"use client";

import { useId, useState, type FormEvent } from "react";
import { toast } from "sonner";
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
import { updateProfile } from "@/lib/api/api-profile";
import { DEPARTMENT_OPTIONS, isDepartment } from "@/lib/department";
import type { Department } from "@/types/department";
import type {
  UpdateUserProfileRequestDto,
  UserProfileResponseDto,
} from "@/types/profile";

interface StudentEditProfileDialogProps {
  user: UserProfileResponseDto;
  onSaved: () => void;
}

export function StudentEditProfileDialog({
  user,
  onSaved,
}: StudentEditProfileDialogProps) {
  const firstNameId = useId();
  const middleNameId = useId();
  const lastNameId = useId();
  const suffixId = useId();
  const emailId = useId();
  const phoneId = useId();
  const studentNumberId = useId();
  const profile = user.profile;
  const hasStudentNumber = Boolean(profile?.studentNumber?.trim());
  const [isOpen, setIsOpen] = useState(false);
  const [firstName, setFirstName] = useState(profile?.firstName ?? "");
  const [middleName, setMiddleName] = useState(profile?.middleName ?? "");
  const [lastName, setLastName] = useState(profile?.lastName ?? "");
  const [suffix, setSuffix] = useState(profile?.suffix ?? "");
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [studentNumber, setStudentNumber] = useState(
    profile?.studentNumber ?? ""
  );
  const [department, setDepartment] = useState<Department | null>(
    profile?.department ?? null
  );
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleOpenChange(open: boolean): void {
    setIsOpen(open);

    if (open) {
      setFirstName(profile?.firstName ?? "");
      setMiddleName(profile?.middleName ?? "");
      setLastName(profile?.lastName ?? "");
      setSuffix(profile?.suffix ?? "");
      setEmail(user.email);
      setPhone(profile?.phone ?? "");
      setStudentNumber(profile?.studentNumber ?? "");
      setDepartment(profile?.department ?? null);
      setError(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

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

    const payload: UpdateUserProfileRequestDto = {
      firstName: trimmedFirstName,
      middleName: middleName.trim(),
      lastName: trimmedLastName,
      suffix: suffix.trim(),
      email: trimmedEmail,
      phone: phone.trim(),
      department,
    };

    if (!hasStudentNumber) {
      const trimmedStudentNumber = studentNumber.trim();
      if (trimmedStudentNumber) {
        payload.studentNumber = trimmedStudentNumber;
      }
    }

    setIsSubmitting(true);

    try {
      await updateProfile(payload);
      toast.success("Profile updated.");
      setIsOpen(false);
      onSaved();
    } catch (cause: unknown) {
      setError(
        cause instanceof Error ? cause.message : "Failed to update profile."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={handleOpenChange}>
      <Button variant="outline">Edit profile</Button>
      <Dialog
        className="max-h-[90vh] overflow-y-auto sm:max-w-lg"
        isDismissable={!isSubmitting}
      >
        <DialogHeader>
          <DialogTitle>Edit profile</DialogTitle>
          <DialogDescription>Update your student profile details.</DialogDescription>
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
                />
              </Field>
              <Field>
                <FieldLabel htmlFor={suffixId}>Suffix</FieldLabel>
                <Input
                  id={suffixId}
                  name="suffix"
                  value={suffix}
                  maxLength={20}
                  onChange={(event) => setSuffix(event.target.value)}
                />
              </Field>
              <Field className="sm:col-span-2">
                <FieldLabel htmlFor={emailId}>Email</FieldLabel>
                <Input
                  id={emailId}
                  name="email"
                  type="email"
                  value={email}
                  maxLength={100}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor={phoneId}>Phone</FieldLabel>
                <Input
                  id={phoneId}
                  name="phone"
                  type="tel"
                  value={phone}
                  maxLength={20}
                  onChange={(event) => setPhone(event.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel>Department</FieldLabel>
                <Select
                  className="w-full"
                  selectedKey={department ?? 0}
                  onSelectionChange={(key) => {
                    if (key === 0) {
                      setDepartment(null);
                    } else if (typeof key === "string" && isDepartment(key)) {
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
              <Field className="sm:col-span-2">
                <FieldLabel htmlFor={studentNumberId}>Student number</FieldLabel>
                <Input
                  id={studentNumberId}
                  name="studentNumber"
                  value={studentNumber}
                  maxLength={50}
                  readOnly={hasStudentNumber}
                  className="read-only:bg-muted"
                  onChange={(event) => setStudentNumber(event.target.value)}
                />
                <FieldDescription>
                  {hasStudentNumber
                    ? "Your student number is locked and cannot be changed."
                    : "This can only be set once. Make sure it is correct before saving."}
                </FieldDescription>
              </Field>
            </div>
            {error && <FieldError>{error}</FieldError>}
            <DialogFooter>
              <DialogClose variant="outline" isDisabled={isSubmitting}>
                Cancel
              </DialogClose>
              <Button type="submit" isDisabled={isSubmitting}>
                {isSubmitting ? "Saving..." : "Save changes"}
              </Button>
            </DialogFooter>
          </FieldGroup>
        </form>
      </Dialog>
    </DialogTrigger>
  );
}
