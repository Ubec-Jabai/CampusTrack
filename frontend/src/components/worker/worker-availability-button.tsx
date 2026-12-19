"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { updateAvailability } from "@/lib/api/api-profile";

interface WorkerAvailabilityButtonProps {
  available: boolean | null;
  onUpdated: () => void;
}

export function WorkerAvailabilityButton({
  available,
  onUpdated,
}: WorkerAvailabilityButtonProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isAvailable = available === true;

  async function handleToggle() {
    setIsSubmitting(true);

    try {
      await updateAvailability({ available: !isAvailable });
      toast.success(
        isAvailable ? "You are now unavailable." : "You are now available."
      );
      onUpdated();
    } catch (cause: unknown) {
      toast.error(
        cause instanceof Error
          ? cause.message
          : "Failed to update availability."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Button variant="outline" isDisabled={isSubmitting} onPress={handleToggle}>
      {isSubmitting
        ? "Updating availability..."
        : isAvailable
          ? "Set as unavailable"
          : "Set as available"}
    </Button>
  );
}
