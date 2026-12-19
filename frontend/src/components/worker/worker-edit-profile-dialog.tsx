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
import type {
  UpdateUserProfileRequestDto,
  UserProfileResponseDto,
} from "@/types/profile";

interface WorkerEditProfileDialogProps {
  user: UserProfileResponseDto;
  onSaved: () => void;
}

const SUFFIX_OPTIONS = ["Jr.", "Sr.", "II", "III", "IV", "V"];

export function WorkerEditProfileDialog({
  user,
  onSaved,
}: WorkerEditProfileDialogProps) {
  const firstNameId = useId();
  const middleNameId = useId();
  const lastNameId = useId();
  const emailId = useId();
  const phoneId = useId();
  const profile = user.profile;
  const [isOpen, setIsOpen] = useState(false);
  const [firstName, setFirstName] = useState(profile?.firstName ?? "");
  const [middleName, setMiddleName] = useState(profile?.middleName ?? "");
  const [lastName, setLastName] = useState(profile?.lastName ?? "");
  const [suffix, setSuffix] = useState(profile?.suffix ?? "");
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const suffixOptions =
    suffix !== "" && !SUFFIX_OPTIONS.includes(suffix)
      ? [...SUFFIX_OPTIONS, suffix]
      : SUFFIX_OPTIONS;

  function handleOpenChange(open: boolean): void {
    setIsOpen(open);

    if (open) {
      setFirstName(profile?.firstName ?? "");
      setMiddleName(profile?.middleName ?? "");
      setLastName(profile?.lastName ?? "");
      setSuffix(profile?.suffix ?? "");
      setEmail(user.email);
      setPhone(profile?.phone ?? "");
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
      department: profile?.department ?? null,
    };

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
          <DialogDescription>Update your worker profile details.</DialogDescription>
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
              <Field className="sm:col-span-2">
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
