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
import { RoomCriticality, type RoomResponseDto } from "@/types/room";

interface StudentRoomsTableProps {
  rooms: RoomResponseDto[];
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

function formatEnum(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export const criticalityRowClassName: Record<RoomCriticality, string> = {
  [RoomCriticality.LOW]: "bg-green-100/50",
  [RoomCriticality.NORMAL]: "bg-blue-100/50",
  [RoomCriticality.HIGH]: "bg-amber-100/50",
  [RoomCriticality.CRITICAL]: "bg-red-100/50",
};

export function StudentRoomsTable({ rooms }: StudentRoomsTableProps) {
  return (
    <Table aria-label="Rooms">
      <TableHeader>
        <TableHead id="roomNumber" isRowHeader>
          Room
        </TableHead>
        <TableHead id="building">Building</TableHead>
        <TableHead id="roomType">Type</TableHead>
        <TableHead id="capacity">Capacity</TableHead>
        <TableHead id="criticality">Criticality</TableHead>
        <TableHead id="createdAt">Created</TableHead>
      </TableHeader>
      <TableBody
        items={rooms}
        renderEmptyState={() => (
          <div className="py-10 text-center text-muted-foreground">
            No rooms found.
          </div>
        )}
      >
        {(room) => (
          <TableRow
            id={room.id}
            className={criticalityRowClassName[room.criticality]}
          >
            <TableCell>
              <LinkButton
                href={`/student/assets?roomId=${room.id}`}
                variant="link"
                className="h-auto justify-start p-0"
              >
                {room.roomNumber}
              </LinkButton>
            </TableCell>
            <TableCell>{room.building.name}</TableCell>
            <TableCell>{formatEnum(room.roomType)}</TableCell>
            <TableCell>{room.capacity}</TableCell>
            <TableCell>{formatEnum(room.criticality)}</TableCell>
            <TableCell>{formatCreatedAt(room.createdAt)}</TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
