"use client";

import { useAuth } from "@/components/hooks";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { StudentChangePasswordDialog } from "@/components/student/student-change-password-dialog";
import { StudentEditProfileDialog } from "@/components/student/student-edit-profile-dialog";
import { UserGuideCard } from "@/components/user-guide-card";
import { formatDepartment } from "@/lib/department";
import { formatDate, formatEnum, formatProfileName } from "@/lib/format";

export function StudentDashboardPageClient() {
  const { user, isLoading: isAuthLoading, checkAuth } = useAuth();
  const profile = user?.profile ?? null;

  if (isAuthLoading) {
    return (
      <p className="py-10 text-center text-muted-foreground">
        Loading your account...
      </p>
    );
  }

  if (user === null) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Unable to load your account</AlertTitle>
        <AlertDescription>
          Sign in again to view your dashboard.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-4xl font-semibold">Dashboard</h1>
        <p className="text-muted-foreground">Student account details.</p>
      </div>

      <UserGuideCard role="student" />

      <Card>
        <CardHeader>
          <CardTitle>Student profile</CardTitle>
          <CardDescription>Your account details.</CardDescription>
          <CardAction className="hidden sm:block">
            <div className="flex flex-wrap justify-end gap-2">
              <StudentEditProfileDialog
                user={user}
                onSaved={() => {
                  void checkAuth();
                }}
              />
              <StudentChangePasswordDialog />
            </div>
          </CardAction>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground">Name</dt>
              <dd>{formatProfileName(profile)}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground">Email</dt>
              <dd>{user.email ?? "—"}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground">Role</dt>
              <dd>{formatEnum(user.userRole)}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground">Phone</dt>
              <dd>{profile?.phone || "—"}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground">Department</dt>
              <dd>{formatDepartment(profile?.department)}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground">Student number</dt>
              <dd>{profile?.studentNumber || "—"}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground">Created</dt>
              <dd>{formatDate(user.createdAt)}</dd>
            </div>
          </dl>
        </CardContent>
        <CardFooter className="justify-end sm:hidden">
          <div className="flex flex-wrap justify-end gap-2">
            <StudentEditProfileDialog
              user={user}
              onSaved={() => {
                void checkAuth();
              }}
            />
            <StudentChangePasswordDialog />
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
