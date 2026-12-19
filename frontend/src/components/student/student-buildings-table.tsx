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
import { formatDateTime } from "@/lib/format";
import type { BuildingResponseDto } from "@/types/building";

interface StudentBuildingsTableProps {
  buildings: BuildingResponseDto[];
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
                href={`/student/rooms?buildingId=${building.id}`}
                variant="link"
                className="h-auto justify-start p-0"
              >
                {building.name}
              </LinkButton>
            </TableCell>
            <TableCell>{building.id}</TableCell>
            <TableCell>{formatDateTime(building.createdAt)}</TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
