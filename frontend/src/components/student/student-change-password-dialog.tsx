"use client";

import { useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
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
import { logout } from "@/lib/api/api-auth";
import { changePassword } from "@/lib/api/api-profile";

export function StudentChangePasswordDialog() {
  const currentPasswordId = useId();
  const newPasswordId = useId();
  const confirmationId = useId();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleOpenChange(open: boolean): void {
    setIsOpen(open);

    if (open) {
      setCurrentPassword("");
      setPassword("");
      setPasswordConfirmation("");
      setError(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!currentPassword) {
      setError("Current password is required.");
      return;
    }

    if (password.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    if (password !== passwordConfirmation) {
      setError("New passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      await changePassword({ currentPassword, password, passwordConfirmation });
      toast.success("Password changed. Please sign in again.");
      setIsOpen(false);
      await logout();
      router.replace("/login");
    } catch (cause: unknown) {
      setError(
        cause instanceof Error ? cause.message : "Failed to change password."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={handleOpenChange}>
      <Button variant="outline">Change password</Button>
      <Dialog isDismissable={!isSubmitting}>
        <DialogHeader>
          <DialogTitle>Change password</DialogTitle>
          <DialogDescription>
            Enter your current password and choose a new one. You will be
            logged out after the password is changed.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} noValidate>
          <FieldGroup className="gap-5">
            <Field>
              <FieldLabel htmlFor={currentPasswordId}>Current password</FieldLabel>
              <Input
                id={currentPasswordId}
                name="currentPassword"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor={newPasswordId}>New password</FieldLabel>
              <Input
                id={newPasswordId}
                name="password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <FieldDescription>Use at least 8 characters.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor={confirmationId}>
                Confirm new password
              </FieldLabel>
              <Input
                id={confirmationId}
                name="passwordConfirmation"
                type="password"
                autoComplete="new-password"
                value={passwordConfirmation}
                onChange={(event) =>
                  setPasswordConfirmation(event.target.value)
                }
              />
            </Field>
            {error && <FieldError>{error}</FieldError>}
            <DialogFooter>
              <DialogClose variant="outline" isDisabled={isSubmitting}>
                Cancel
              </DialogClose>
              <Button type="submit" isDisabled={isSubmitting}>
                {isSubmitting ? "Changing password..." : "Change password"}
              </Button>
            </DialogFooter>
          </FieldGroup>
        </form>
      </Dialog>
    </DialogTrigger>
  );
}
