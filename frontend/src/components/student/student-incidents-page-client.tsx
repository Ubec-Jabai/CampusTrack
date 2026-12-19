"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import {
  INCIDENT_CATEGORY_OPTIONS,
  INCIDENT_PRIORITY_OPTIONS,
  INCIDENT_STATUS_OPTIONS,
  isIncidentOptionValue,
} from "@/components/admin/admin-incident-options";
import { IncidentFormDialog } from "@/components/admin/admin-incident-form-dialog";
import { RoomSelect } from "@/components/admin/admin-room-select";
import { useAuth } from "@/components/hooks";
import {
  StudentIncidentsTable,
  statusRowClassName,
} from "@/components/student/student-incidents-table";
import { WorkerIncidentDetailsDialog } from "@/components/worker/worker-incident-details-dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getIncident, searchIncidents } from "@/lib/api/api-incidents";
import { getRooms } from "@/lib/api/api-rooms";
import {
  IncidentCategory,
  IncidentPriority,
  IncidentStatus,
  type IncidentResponseDto,
} from "@/types/incident";
import type { PageMeta } from "@/types/page";
import type { RoomResponseDto } from "@/types/room";

interface StudentIncidentFilters {
  incidentNumber: string;
  assetId: number | null;
  roomId: number | null;
  category: IncidentCategory | null;
  priority: IncidentPriority | null;
  status: IncidentStatus | null;
  from: string;
  to: string;
}

const EMPTY_FILTERS: StudentIncidentFilters = {
  incidentNumber: "",
  assetId: null,
  roomId: null,
  category: null,
  priority: null,
  status: null,
  from: "",
  to: "",
};

function parseIncidentId(value: string | null): number | null {
  if (value === null) {
    return null;
  }

  const id = Number(value);

  return Number.isInteger(id) && id > 0 ? id : null;
}

function parseAssetId(value: string | null): number | null {
  if (value === null || value === "") {
    return null;
  }

  const assetId = Number(value);

  return Number.isInteger(assetId) && assetId > 0 ? assetId : null;
}

function fetchIncidents(
  targetPage: number,
  activeFilters: StudentIncidentFilters
) {
  return searchIncidents({
    incidentNumber: activeFilters.incidentNumber || undefined,
    assetId: activeFilters.assetId ?? undefined,
    roomId: activeFilters.roomId ?? undefined,
    category: activeFilters.category ?? undefined,
    priority: activeFilters.priority ?? undefined,
    status: activeFilters.status ?? undefined,
    from: activeFilters.from || undefined,
    to: activeFilters.to || undefined,
    page: targetPage,
  });
}

async function loadAllRooms(): Promise<RoomResponseDto[]> {
  const rooms: RoomResponseDto[] = [];
  let page = 1;
  let totalPages = 1;

  do {
    const result = await getRooms({ page, size: 50 });
    rooms.push(...result.content);
    totalPages = Math.max(result.page.totalPages, 1);
    page += 1;
  } while (page <= totalPages);

  return rooms;
}

export function StudentIncidentsPageClient() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const searchParams = useSearchParams();
  const initialIncidentId = parseIncidentId(searchParams.get("incidentId"));
  const initialAssetId = parseAssetId(searchParams.get("assetId"));
  const [incidents, setIncidents] = useState<IncidentResponseDto[]>([]);
  const [detailIncident, setDetailIncident] =
    useState<IncidentResponseDto | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [rooms, setRooms] = useState<RoomResponseDto[]>([]);
  const [roomsError, setRoomsError] = useState<string | null>(null);
  const [pageMeta, setPageMeta] = useState<PageMeta | null>(null);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<StudentIncidentFilters>({
    ...EMPTY_FILTERS,
    assetId: initialAssetId,
  });
  const [appliedFilters, setAppliedFilters] =
    useState<StudentIncidentFilters>({
      ...EMPTY_FILTERS,
      assetId: initialAssetId,
    });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const studentId = user?.id;

  const loadIncidents = useCallback(
    async (targetPage: number, activeFilters: StudentIncidentFilters) => {
      if (studentId === undefined) {
        return;
      }

      try {
        const result = await fetchIncidents(targetPage, activeFilters);

        setIncidents(result.content);
        setPageMeta(result.page);
        setPage(targetPage);
        setError(null);
      } catch (cause: unknown) {
        setError(
          cause instanceof Error ? cause.message : "Failed to load incidents."
        );
      } finally {
        setIsLoading(false);
      }
    },
    [studentId]
  );

  useEffect(() => {
    if (studentId === undefined) {
      return;
    }

    let ignore = false;
    const initialFilters = {
      ...EMPTY_FILTERS,
      assetId: initialAssetId,
    };

    fetchIncidents(1, initialFilters)
      .then((result) => {
        if (ignore) {
          return;
        }

        setIncidents(result.content);
        setPageMeta(result.page);
        setPage(1);
        setError(null);
        setIsLoading(false);
      })
      .catch((cause: unknown) => {
        if (ignore) {
          return;
        }

        setError(
          cause instanceof Error ? cause.message : "Failed to load incidents."
        );
        setIsLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [studentId, initialAssetId]);

  useEffect(() => {
    let ignore = false;

    loadAllRooms()
      .then((roomList) => {
        if (ignore) {
          return;
        }

        setRooms(roomList);
        setRoomsError(null);
      })
      .catch((cause: unknown) => {
        if (ignore) {
          return;
        }

        setRoomsError(
          cause instanceof Error ? cause.message : "Failed to load rooms."
        );
      });

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (initialIncidentId === null) {
      return;
    }

    let ignore = false;

    getIncident(initialIncidentId)
      .then((incident) => {
        if (!ignore) {
          setDetailIncident(incident);
        }
      })
      .catch((cause: unknown) => {
        if (!ignore) {
          setDetailError(
            cause instanceof Error ? cause.message : "Failed to load incident."
          );
        }
      });

    return () => {
      ignore = true;
    };
  }, [initialIncidentId]);

  function refresh(targetPage: number, activeFilters: StudentIncidentFilters) {
    setIsLoading(true);
    setError(null);
    void loadIncidents(targetPage, activeFilters);
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedFilters(filters);
    refresh(1, filters);
  }

  function handleClear() {
    setFilters(EMPTY_FILTERS);
    setAppliedFilters(EMPTY_FILTERS);
    refresh(1, EMPTY_FILTERS);
  }

  function handlePrevious() {
    refresh(page - 1, appliedFilters);
  }

  function handleNext() {
    refresh(page + 1, appliedFilters);
  }

  function handleReload() {
    refresh(page, appliedFilters);
  }

  const totalPages = pageMeta ? Math.max(pageMeta.totalPages, 1) : 1;

  if (isAuthLoading) {
    return (
      <p className="py-10 text-center text-muted-foreground">
        Loading your account...
      </p>
    );
  }

  if (studentId === undefined) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Unable to load your account</AlertTitle>
        <AlertDescription>
          Sign in again to view incident reports.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-4xl font-semibold">Incidents</h1>
        <p className="text-muted-foreground">
          View incident reports you submitted.
        </p>
      </div>

      {roomsError && (
        <Alert variant="destructive">
          <AlertTitle>Unable to load rooms</AlertTitle>
          <AlertDescription>{roomsError}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <form onSubmit={handleSearch} noValidate className="flex flex-1 flex-col gap-3">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <Field>
              <FieldLabel htmlFor="student-incident-filter-number">
                Incident number
              </FieldLabel>
              <Input
                id="student-incident-filter-number"
                name="incidentNumber"
                value={filters.incidentNumber}
                maxLength={50}
                onChange={(event) =>
                  setFilters({
                    ...filters,
                    incidentNumber: event.target.value,
                  })
                }
              />
            </Field>
            <Field>
              <FieldLabel>Room</FieldLabel>
              <RoomSelect
                rooms={rooms}
                selectedRoomId={filters.roomId}
                onChange={(roomId) => setFilters({ ...filters, roomId })}
                placeholder="Any room"
                ariaLabel="Room"
                allowClear
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="student-incident-filter-asset">
                Asset ID
              </FieldLabel>
              <Input
                id="student-incident-filter-asset"
                name="assetId"
                type="number"
                min={1}
                value={filters.assetId ?? ""}
                onChange={(event) =>
                  setFilters({
                    ...filters,
                    assetId: parseAssetId(event.target.value),
                  })
                }
              />
            </Field>
            <Field>
              <FieldLabel>Category</FieldLabel>
              <Select
                className="w-full"
                aria-label="Category"
                selectedKey={filters.category ?? 0}
                onSelectionChange={(key) => {
                  if (key === 0) {
                    setFilters({ ...filters, category: null });
                  } else if (
                    typeof key === "string" &&
                    isIncidentOptionValue(INCIDENT_CATEGORY_OPTIONS, key)
                  ) {
                    setFilters({ ...filters, category: key });
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem id={0}>Any category</SelectItem>
                  {INCIDENT_CATEGORY_OPTIONS.map((option) => (
                    <SelectItem key={option.id} id={option.id}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel>Priority</FieldLabel>
              <Select
                className="w-full"
                aria-label="Priority"
                selectedKey={filters.priority ?? 0}
                onSelectionChange={(key) => {
                  if (key === 0) {
                    setFilters({ ...filters, priority: null });
                  } else if (
                    typeof key === "string" &&
                    isIncidentOptionValue(INCIDENT_PRIORITY_OPTIONS, key)
                  ) {
                    setFilters({ ...filters, priority: key });
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem id={0}>Any priority</SelectItem>
                  {INCIDENT_PRIORITY_OPTIONS.map((option) => (
                    <SelectItem key={option.id} id={option.id}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel>Status</FieldLabel>
              <Select
                className="w-full"
                aria-label="Status"
                selectedKey={filters.status ?? 0}
                onSelectionChange={(key) => {
                  if (key === 0) {
                    setFilters({ ...filters, status: null });
                  } else if (
                    typeof key === "string" &&
                    isIncidentOptionValue(INCIDENT_STATUS_OPTIONS, key)
                  ) {
                    setFilters({ ...filters, status: key });
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem id={0}>Any status</SelectItem>
                  {INCIDENT_STATUS_OPTIONS.map((option) => (
                    <SelectItem key={option.id} id={option.id}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="student-incident-filter-from">
                Created from
              </FieldLabel>
              <Input
                id="student-incident-filter-from"
                name="from"
                type="date"
                value={filters.from}
                onChange={(event) =>
                  setFilters({ ...filters, from: event.target.value })
                }
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="student-incident-filter-to">
                Created to
              </FieldLabel>
              <Input
                id="student-incident-filter-to"
                name="to"
                type="date"
                value={filters.to}
                onChange={(event) =>
                  setFilters({ ...filters, to: event.target.value })
                }
              />
            </Field>
          </div>
          <div className="flex gap-2">
            <Button type="submit" isDisabled={isLoading}>
              Search
            </Button>
            <Button
              type="button"
              variant="outline"
              onPress={handleClear}
              isDisabled={isLoading}
            >
              Clear
            </Button>
          </div>
        </form>
        <IncidentFormDialog
          rooms={rooms}
          users={[]}
          fixedReporterId={studentId}
          onSaved={handleReload}
          trigger={
            <Button isDisabled={rooms.length === 0}>Report incident</Button>
          }
        />
      </div>

      {detailError && (
        <Alert variant="destructive">
          <AlertTitle>Unable to open incident</AlertTitle>
          <AlertDescription>{detailError}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardContent>
          {!isLoading && !error && (
            <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="text-muted-foreground">Status colors</span>
              {INCIDENT_STATUS_OPTIONS.map((option) => (
                <span key={option.id} className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={`size-4 rounded-sm border ${statusRowClassName[option.id]}`}
                  />
                  <span>{option.label}</span>
                </span>
              ))}
            </div>
          )}

          {isLoading && (
            <p className="py-10 text-center text-muted-foreground">
              Loading incidents...
            </p>
          )}

          {!isLoading && error && (
            <div className="flex flex-col gap-3 py-6">
              <Alert variant="destructive">
                <AlertTitle>Unable to load incidents</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
              <div>
                <Button
                  variant="outline"
                  onPress={() => refresh(page, appliedFilters)}
                >
                  Retry
                </Button>
              </div>
            </div>
          )}

          {!isLoading && !error && (
            <StudentIncidentsTable incidents={incidents} />
          )}
        </CardContent>

        {!isLoading && !error && (
          <CardFooter className="flex-col gap-3 border-t sm:flex-row sm:justify-between">
            <p className="text-muted-foreground">
              {pageMeta ? `${pageMeta.totalElements} incidents` : ""}
            </p>
            <div className="flex items-center gap-2">
              <p className="text-muted-foreground">
                Page {page} of {totalPages}
              </p>
              <Button
                variant="outline"
                size="sm"
                isDisabled={page <= 1}
                onPress={handlePrevious}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                isDisabled={page >= totalPages}
                onPress={handleNext}
              >
                Next
              </Button>
            </div>
          </CardFooter>
        )}
      </Card>

      {detailIncident && (
        <WorkerIncidentDetailsDialog incident={detailIncident} defaultOpen />
      )}
    </div>
  );
}
