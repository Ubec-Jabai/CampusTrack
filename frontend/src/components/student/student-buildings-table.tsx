"use client";

import { LinkButton } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { BuildingResponseDto } from "@/types/building";

interface StudentBuildingsTableProps {
  buildings: BuildingResponseDto[];
}

function formatCreatedAt(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function StudentBuildingsTable({
  buildings,
}: StudentBuildingsTableProps) {
  return (
    <Table aria-label="Buildings">
      <TableHeader>
        <TableHead id="name" isRowHeader>
          Name
        </TableHead>
        <TableHead id="id">ID</TableHead>
        <TableHead id="createdAt">Created</TableHead>
      </TableHeader>
      <TableBody
        items={buildings}
        renderEmptyState={() => (
          <div className="py-10 text-center text-muted-foreground">
            No buildings found.
          </div>
        )}
      >
        {(building) => (
          <TableRow id={building.id}>
            <TableCell>
              <LinkButton
                href={`/student/assets?buildingId=${building.id}`}
                variant="link"
                className="h-auto justify-start p-0"
              >
                {building.name}
              </LinkButton>
            </TableCell>
            <TableCell>{building.id}</TableCell>
            <TableCell>{formatCreatedAt(building.createdAt)}</TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
