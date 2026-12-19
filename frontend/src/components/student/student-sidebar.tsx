"use client";

import { useEffect, useState } from "react";
import { LogOutIcon } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { logout } from "@/lib/api/api-auth";
import { getUnreadCount } from "@/lib/api/api-notification";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

const navItems = [
  { href: "/student", label: "Home" },
  { href: "/student/buildings", label: "Buildings" },
  { href: "/student/rooms", label: "Rooms" },
  { href: "/student/assets", label: "Assets" },
  { href: "/student/incidents", label: "Incidents" },
  { href: "/student/notifications", label: "Notifications" },
];

export function StudentSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { isMobile, setOpenMobile } = useSidebar();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let ignore = false;

    getUnreadCount()
      .then((result) => {
        if (!ignore) {
          setUnreadCount(result.unreadCount);
        }
      })
      .catch(() => undefined);

    return () => {
      ignore = true;
    };
  }, [pathname]);

  async function handleLogout() {
    await logout();
    router.replace("/login");
  }

  function handleNavigate() {
    if (isMobile) setOpenMobile(false);
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="px-2 py-1">
          <p className="font-medium">CampusTrack</p>
          <p className="text-muted-foreground">Student</p>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Operations</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    href={item.href}
                    isActive={pathname === item.href}
                    tooltip={item.label}
                    onPress={handleNavigate}
                  >
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                  {item.href === "/student/notifications" && unreadCount > 0 && (
                    <SidebarMenuBadge>{unreadCount}</SidebarMenuBadge>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Log out"
              onPress={handleLogout}
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOutIcon aria-hidden="true" />
              <span>Log out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
