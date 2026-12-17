"use client";

import { useId, useState, type ReactNode } from "react";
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
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { updateIncident } from "@/lib/api/api-incidents";
import {
  IncidentStatus,
  type IncidentResponseDto,
} from "@/types/incident";

interface WorkerIncidentUnresolveDialogProps {
  trigger: ReactNode;
  incident: IncidentResponseDto;
  onUpdated: () => void;
}

export function WorkerIncidentUnresolveDialog({
  trigger,
  incident,
  onUpdated,
}: WorkerIncidentUnresolveDialogProps) {
  const reasonId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleOpenChange(open: boolean): void {
    setIsOpen(open);

    if (open) {
      setReason("");
      setError(null);
    }
  }

  async function handleUnresolve() {
    const trimmedReason = reason.trim();

    if (trimmedReason.length === 0) {
      setError("Reason is required.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await updateIncident(incident.id, {
        status: IncidentStatus.UNRESOLVED,
        unresolvedReason: trimmedReason,
      });
      toast.success("Incident marked unresolved.");
      setIsOpen(false);
      onUpdated();
    } catch (cause: unknown) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Failed to mark incident unresolved."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={handleOpenChange}>
      {trigger}
      <Dialog isDismissable={!isSubmitting}>
        <DialogHeader>
          <DialogTitle>Mark incident unresolved</DialogTitle>
          <DialogDescription>
            Mark incident {incident.incidentNumber} as unresolved. It stays
            assigned to you and can be resolved later.
          </DialogDescription>
        </DialogHeader>
        <FieldGroup className="gap-5">
          <Field>
            <FieldLabel htmlFor={reasonId}>Reason</FieldLabel>
            <Textarea
              id={reasonId}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              maxLength={500}
              required
            />
          </Field>
          {error && <FieldError>{error}</FieldError>}
          <DialogFooter>
            <DialogClose variant="outline" isDisabled={isSubmitting}>
              Cancel
            </DialogClose>
            <Button onPress={handleUnresolve} isDisabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Unresolve"}
            </Button>
          </DialogFooter>
        </FieldGroup>
      </Dialog>
    </DialogTrigger>
  );
}
