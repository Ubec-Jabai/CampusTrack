"use client";

import {
  useEffect,
  useId,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import {
  SPECIALTY_OPTIONS,
  USER_ROLE_OPTIONS,
  isSpecialty,
  isUserRole,
} from "@/components/admin/admin-user-options";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createUser, updateUser } from "@/lib/api/api-admin-users";
import {
  createWorkerSpecialty,
  deleteWorkerSpecialty,
  getWorkerSpecialties,
  updateWorkerSpecialty,
} from "@/lib/api/api-worker-specialties";
import { DEPARTMENT_OPTIONS, isDepartment } from "@/lib/department";
import { UserRole } from "@/types/auth";
import type { Department } from "@/types/department";
import type { UserProfileResponseDto } from "@/types/profile";
import type { Specialty } from "@/types/specialty";
import type { UpdateUserRequestDto } from "@/types/user";

interface UserFormDialogProps {
  trigger: ReactNode;
  user?: UserProfileResponseDto;
  onSaved: () => void;
}

const AVAILABILITY_OPTIONS: { id: string; label: string }[] = [
  { id: "available", label: "Available" },
  { id: "unavailable", label: "Unavailable" },
];

const SUFFIX_OPTIONS = ["Jr.", "Sr.", "II", "III", "IV", "V"];

function getAvailabilityLabel(available: boolean | null): string {
  if (available === null) {
    return "Not set";
  }
  return available ? "Available" : "Unavailable";
}

async function replaceWorkerSpecialty(
  userId: number,
  selected: Specialty,
  existing: Specialty[]
): Promise<void> {
  if (existing.length === 0) {
    await createWorkerSpecialty({ userId, specialty: selected });
    return;
  }

  const [primary, ...others] = existing;

  if (!existing.includes(selected)) {
    await updateWorkerSpecialty(userId, primary, { specialty: selected });
  } else if (primary !== selected) {
    await deleteWorkerSpecialty(userId, primary);
  }

  for (const specialty of others) {
    if (specialty !== selected) {
      await deleteWorkerSpecialty(userId, specialty);
    }
  }
}

export function UserFormDialog({ trigger, user, onSaved }: UserFormDialogProps) {
  const firstNameId = useId();
  const middleNameId = useId();
  const lastNameId = useId();
  const emailId = useId();
  const passwordId = useId();
  const phoneId = useId();
  const studentNumberId = useId();
  const profile = user?.profile ?? null;
  const [isOpen, setIsOpen] = useState(false);
  const [firstName, setFirstName] = useState(profile?.firstName ?? "");
  const [middleName, setMiddleName] = useState(profile?.middleName ?? "");
  const [lastName, setLastName] = useState(profile?.lastName ?? "");
  const [suffix, setSuffix] = useState(profile?.suffix ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [password, setPassword] = useState("");
  const [userRole, setUserRole] = useState<UserRole>(
    user?.userRole ?? UserRole.STUDENT
  );
  const [specialty, setSpecialty] = useState<Specialty | null>(null);
  const [workerSpecialties, setWorkerSpecialties] = useState<Specialty[] | null>(
    null
  );
  const [isLoadingSpecialties, setIsLoadingSpecialties] = useState(false);
  const [available, setAvailable] = useState<boolean | null>(
    profile?.available ?? null
  );
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [studentNumber, setStudentNumber] = useState(
    profile?.studentNumber ?? ""
  );
  const [department, setDepartment] = useState<Department | null>(
    profile?.department ?? null
  );
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditing = user !== undefined;
  const editingUserId = user?.id;
  const showsStudentDetails = userRole === UserRole.STUDENT;
  const suffixOptions =
    suffix !== "" && !SUFFIX_OPTIONS.includes(suffix)
      ? [...SUFFIX_OPTIONS, suffix]
      : SUFFIX_OPTIONS;
  const editDescription =
    userRole === UserRole.ADMIN
      ? "Update this user's name, contact details, role, or password."
      : userRole === UserRole.WORKER
        ? "Update this user's name, contact details, role, availability, specialty, or password."
        : "Update this user's name, contact details, role, or password.";
  const submitLabel = isSubmitting
    ? "Saving..."
    : isEditing
      ? "Save changes"
      : "Create user";

  function handleOpenChange(open: boolean): void {
    setIsOpen(open);

    if (open) {
      setFirstName(profile?.firstName ?? "");
      setMiddleName(profile?.middleName ?? "");
      setLastName(profile?.lastName ?? "");
      setSuffix(profile?.suffix ?? "");
      setEmail(user?.email ?? "");
      setPassword("");
      setUserRole(user?.userRole ?? UserRole.STUDENT);
      setSpecialty(null);
      setWorkerSpecialties(null);
      setIsLoadingSpecialties(false);
      setAvailable(profile?.available ?? (isEditing ? null : true));
      setPhone(profile?.phone ?? "");
      setStudentNumber(profile?.studentNumber ?? "");
      setDepartment(profile?.department ?? null);
      setError(null);
    }
  }

  useEffect(() => {
    let isMounted = false;

    function main() {
      if (
        !isOpen ||
        editingUserId === undefined ||
        userRole !== UserRole.WORKER
      ) {
        setIsLoadingSpecialties(false);
        return;
      }

      isMounted = true;
      setIsLoadingSpecialties(true);
      setSpecialty(null);
      setWorkerSpecialties(null);

      getWorkerSpecialties(editingUserId)
        .then((items) => {
          if (!isMounted) {
            return;
          }

          const specialties = items.map((item) => item.specialty);
          setWorkerSpecialties(specialties);
          setSpecialty(specialties[0] ?? null);
        })
        .catch((cause: unknown) => {
          if (!isMounted) {
            return;
          }

          setError(
            cause instanceof Error
              ? cause.message
              : "Failed to load worker specialty."
          );
        })
        .finally(() => {
          if (isMounted) {
            setIsLoadingSpecialties(false);
          }
        });
    }

    main();

    return () => {
      isMounted = false;
    };
  }, [isOpen, editingUserId, userRole]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isEditing) {
      const trimmedFirstName = firstName.trim();
      if (!trimmedFirstName) {
        setError("First name is required.");
        return;
      }

      const trimmedLastName = lastName.trim();
      if (!trimmedLastName) {
        setError("Last name is required.");
        return;
      }

      const trimmedEmail = email.trim();
      if (!trimmedEmail) {
        setError("Email is required.");
        return;
      }

      if (password.length < 8) {
        setError("Password must be at least 8 characters.");
        return;
      }

      if (userRole === UserRole.WORKER && !specialty) {
        setError("Specialty is required.");
        return;
      }

      setIsSubmitting(true);
      setError(null);

      try {
        const createdUser = await createUser({
          firstName: trimmedFirstName,
          middleName: middleName.trim() || undefined,
          lastName: trimmedLastName,
          suffix: suffix.trim() || undefined,
          phone: phone.trim() || undefined,
          studentNumber: showsStudentDetails
            ? studentNumber.trim() || undefined
            : undefined,
          department: showsStudentDetails ? department ?? undefined : undefined,
          email: trimmedEmail,
          password,
          userRole,
          available:
            userRole === UserRole.WORKER && available !== null
              ? available
              : undefined,
        });

        if (userRole === UserRole.WORKER && specialty) {
          try {
            await createWorkerSpecialty({
              userId: createdUser.id,
              specialty,
            });
          } catch (cause: unknown) {
            toast.error(
              cause instanceof Error
                ? `User created, but assigning the specialty failed: ${cause.message}`
                : "User created, but assigning the specialty failed."
            );
            setIsOpen(false);
            onSaved();
            return;
          }
        }

        toast.success("User created.");
        setIsOpen(false);
        onSaved();
      } catch (cause: unknown) {
        setError(
          cause instanceof Error ? cause.message : "Failed to create user."
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    const trimmedFirstName = firstName.trim();
    if (!trimmedFirstName) {
      setError("First name is required.");
      return;
    }

    const trimmedLastName = lastName.trim();
    if (!trimmedLastName) {
      setError("Last name is required.");
      return;
    }

    if (password !== "" && password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (userRole === UserRole.WORKER) {
      if (!specialty) {
        setError("Specialty is required.");
        return;
      }
      if (workerSpecialties === null) {
        setError("Unable to load the worker's current specialty.");
        return;
      }
    }

    setIsSubmitting(true);
    setError(null);

    const payload: UpdateUserRequestDto = {
      userRole,
      firstName: trimmedFirstName,
      middleName: middleName.trim(),
      lastName: trimmedLastName,
      suffix: suffix.trim(),
      phone: phone.trim(),
    };
    if (password !== "") {
      payload.password = password;
    }
    if (userRole === UserRole.WORKER && available !== null) {
      payload.available = available;
    }

    try {
      await updateUser(user.id, payload);

      if (
        userRole === UserRole.WORKER &&
        specialty &&
        workerSpecialties !== null
      ) {
        const currentSpecialty = workerSpecialties[0] ?? null;
        if (specialty !== currentSpecialty) {
          try {
            await replaceWorkerSpecialty(
              user.id,
              specialty,
              workerSpecialties
            );
          } catch (cause: unknown) {
            toast.error(
              cause instanceof Error
                ? `User updated, but updating the specialty failed: ${cause.message}`
                : "User updated, but updating the specialty failed."
            );
            setIsOpen(false);
            onSaved();
            return;
          }
        }
      }

      toast.success("User updated.");
      setIsOpen(false);
      onSaved();
    } catch (cause: unknown) {
      setError(
        cause instanceof Error ? cause.message : "Failed to update user."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={handleOpenChange}>
      {trigger}
      <Dialog className="sm:max-w-lg" isDismissable={!isSubmitting}>
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit user" : "New user"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? editDescription
              : "Add a new user account to the campus."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} noValidate>
          <FieldGroup className="gap-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor={firstNameId}>First name</FieldLabel>
                <Input
                  id={firstNameId}
                  name="firstName"
                  value={firstName}
                  maxLength={100}
                  onChange={(event) => setFirstName(event.target.value)}
                  required
                />
              </Field>
              <Field>
                <FieldLabel htmlFor={middleNameId}>Middle name</FieldLabel>
                <Input
                  id={middleNameId}
                  name="middleName"
                  value={middleName}
                  maxLength={100}
                  onChange={(event) => setMiddleName(event.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor={lastNameId}>Last name</FieldLabel>
                <Input
                  id={lastNameId}
                  name="lastName"
                  value={lastName}
                  maxLength={100}
                  onChange={(event) => setLastName(event.target.value)}
                  required
                />
              </Field>
              <Field>
                <FieldLabel>Suffix</FieldLabel>
                <Select
                  className="w-full"
                  selectedKey={suffix || null}
                  onSelectionChange={(key) => {
                    if (key === "none") {
                      setSuffix("");
                    } else if (typeof key === "string") {
                      setSuffix(key);
                    }
                  }}
                  placeholder="Select suffix"
                  aria-label="Suffix"
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem id="none">None</SelectItem>
                    {suffixOptions.map((option) => (
                      <SelectItem key={option} id={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field
                className={
                  isEditing || !showsStudentDetails ? "sm:col-span-2" : undefined
                }
              >
                <FieldLabel htmlFor={phoneId}>Phone</FieldLabel>
                <Input
                  id={phoneId}
                  name="phone"
                  value={phone}
                  maxLength={20}
                  onChange={(event) => setPhone(event.target.value)}
                />
              </Field>
              {!isEditing && showsStudentDetails && (
                <>
                  <Field>
                    <FieldLabel htmlFor={studentNumberId}>
                      Student number
                    </FieldLabel>
                    <Input
                      id={studentNumberId}
                      name="studentNumber"
                      value={studentNumber}
                      maxLength={50}
                      onChange={(event) =>
                        setStudentNumber(event.target.value)
                      }
                    />
                  </Field>
                  <Field className="sm:col-span-2">
                    <FieldLabel>Department</FieldLabel>
                    <Select
                      className="w-full"
                      selectedKey={department ?? 0}
                      onSelectionChange={(key) => {
                        if (key === 0) {
                          setDepartment(null);
                        } else if (
                          typeof key === "string" &&
                          isDepartment(key)
                        ) {
                          setDepartment(key);
                        }
                      }}
                      aria-label="Department"
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem id={0}>Not set</SelectItem>
                        {DEPARTMENT_OPTIONS.map((option) => (
                          <SelectItem key={option.id} id={option.id}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                </>
              )}
              {!isEditing && (
                <Field className="sm:col-span-2">
                  <FieldLabel htmlFor={emailId}>Email</FieldLabel>
                  <Input
                    id={emailId}
                    name="email"
                    type="email"
                    value={email}
                    maxLength={100}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                  />
                </Field>
              )}
            </div>
            <Field>
              <FieldLabel>Role</FieldLabel>
              <Select
                className="w-full"
                selectedKey={userRole}
                onSelectionChange={(key) => {
                  if (typeof key === "string" && isUserRole(key)) {
                    setUserRole(key);
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {USER_ROLE_OPTIONS.map((option) => (
                    <SelectItem key={option.id} id={option.id}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            {userRole === UserRole.WORKER && (
              <Field>
                <FieldLabel>Specialty</FieldLabel>
                <Select
                  className="w-full"
                  placeholder="Select a specialty"
                  selectedKey={specialty}
                  onSelectionChange={(key) => {
                    if (typeof key === "string" && isSpecialty(key)) {
                      setSpecialty(key);
                    }
                  }}
                  isDisabled={isLoadingSpecialties}
                  aria-label="Specialty"
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SPECIALTY_OPTIONS.map((option) => (
                      <SelectItem key={option.id} id={option.id}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            )}
            {userRole === UserRole.WORKER && (
              <Field>
                <FieldLabel>Availability</FieldLabel>
                <Select
                  className="w-full"
                  selectedKey={
                    available === null
                      ? 0
                      : available
                        ? "available"
                        : "unavailable"
                  }
                  onSelectionChange={(key) => {
                    if (key === 0) {
                      setAvailable(null);
                    } else if (key === "available") {
                      setAvailable(true);
                    } else if (key === "unavailable") {
                      setAvailable(false);
                    }
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {isEditing && <SelectItem id={0}>Not set</SelectItem>}
                    {AVAILABILITY_OPTIONS.map((option) => (
                      <SelectItem key={option.id} id={option.id}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {isEditing && (
                  <FieldDescription>
                    {`Current availability: ${getAvailabilityLabel(
                      profile?.available ?? null
                    )}.`}
                  </FieldDescription>
                )}
              </Field>
            )}
            <Field>
              <FieldLabel htmlFor={passwordId}>
                {isEditing ? "New password" : "Password"}
              </FieldLabel>
              <Input
                id={passwordId}
                name="password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required={!isEditing}
              />
              {isEditing && (
                <FieldDescription>
                  Leave blank to keep the current password.
                </FieldDescription>
              )}
            </Field>
            {error && <FieldError>{error}</FieldError>}
            <DialogFooter>
              <DialogClose variant="outline" isDisabled={isSubmitting}>
                Cancel
              </DialogClose>
              <Button
                type="submit"
                isDisabled={isSubmitting || isLoadingSpecialties}
              >
                {submitLabel}
              </Button>
            </DialogFooter>
          </FieldGroup>
        </form>
      </Dialog>
    </DialogTrigger>
  );
}
