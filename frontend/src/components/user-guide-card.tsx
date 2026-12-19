import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type UserGuideRole = "student" | "worker" | "admin";

interface UserGuideStep {
  title: string;
  description: string;
}

interface UserGuideContent {
  description: string;
  steps: UserGuideStep[];
}

const GUIDES: Record<UserGuideRole, UserGuideContent> = {
  student: {
    description: "A short guide for students.",
    steps: [
      {
        title: "Find campus information.",
        description:
          "Use the menu to open Buildings, Rooms, or Assets (the items in a room). Search the list, then select View to see more details.",
      },
      {
        title: "Report a problem.",
        description:
          "Open Incidents and select Report incident. Choose the room and the asset (the item with the problem), then describe what is wrong. Add a photo if you have one, and select Create incident.",
      },
      {
        title: "Check your reports.",
        description:
          "In Incidents, select View to read the details and see the latest status. Use the search fields to find an older report.",
      },
      {
        title: "Read your notifications.",
        description:
          "Open Notifications to see updates about your reports. Select a message to open its incident, or select Mark as read.",
      },
      {
        title: "Keep your account safe.",
        description:
          "On Home, use Edit profile to update your details and Change password to choose a new password. Never share your password with anyone.",
      },
    ],
  },
  worker: {
    description: "A short guide for workers.",
    steps: [
      {
        title: "Set your availability.",
        description:
          "On Home, select Set as available when you can take work. Select Set as unavailable when you cannot.",
      },
      {
        title: "Open your assigned work.",
        description:
          "Use the menu to open Incidents. The list shows incidents assigned to you. Select View to read the details.",
      },
      {
        title: "Record what you find.",
        description:
          "After you check the problem, select Inspect. The incident moves to Pending review.",
      },
      {
        title: "Approve or reject the report.",
        description:
          "When the status is Pending review, select Approve if the work should go ahead, or Reject if it should not. Read the message on the screen before you confirm.",
      },
      {
        title: "Finish the work.",
        description:
          "After the work is approved and fixed, select Resolve. If an approved problem needs more work, select Unresolve and explain why. Open Notifications to read updates about your work.",
      },
    ],
  },
  admin: {
    description: "A short guide for administrators.",
    steps: [
      {
        title: "Add records in order.",
        description:
          "A room needs a building, and an asset needs a room. Use the menu to add Buildings first, then Rooms, and then Assets. Select New building, New room, or New asset to begin.",
      },
      {
        title: "Manage incidents.",
        description:
          "Open Incidents to see all reports. Select Assign to give a report to a worker. Select New incident to add a report, or use the buttons at the end of a row to view, edit, or delete one.",
      },
      {
        title: "Manage users.",
        description:
          "Open Users to see all accounts. Select New user to add an account. Use the buttons at the end of a row to view, edit, or delete an account.",
      },
      {
        title: "Review the totals.",
        description:
          "On Home, the Dashboard shows how many buildings, rooms, assets, incidents, and users are in the system.",
      },
      {
        title: "Keep your account safe.",
        description:
          "On Home, use Edit profile to update your details and Change password to choose a new password. Never share your password with anyone.",
      },
    ],
  },
};

export function UserGuideCard({ role }: { role: UserGuideRole }) {
  const guide = GUIDES[role];

  return (
    <Card>
      <CardHeader>
        <CardTitle>How to use CampusTrack</CardTitle>
        <CardDescription>{guide.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <ol className="list-decimal space-y-4 pl-5">
          {guide.steps.map((step) => (
            <li key={step.title}>
              <p>
                <strong>{step.title}</strong> {step.description}
              </p>
            </li>
          ))}
        </ol>
      </CardContent>
      <CardFooter>
        <p className="text-muted-foreground">
          You can return to this guide whenever you need it.
        </p>
      </CardFooter>
    </Card>
  );
}
