ALTER TABLE incidents
    ADD COLUMN unresolved_reason VARCHAR(500) NULL AFTER rejection_reason;