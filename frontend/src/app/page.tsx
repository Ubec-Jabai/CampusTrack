"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/hooks/use-auth";
import { roleHome } from "@/lib/auth/role-home";

export default function HomePage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) {
      return;
    }

    router.replace(user ? roleHome[user.userRole] : "/login");
  }, [isLoading, user, router]);

  return (
    <main className="flex min-h-full flex-1 items-center justify-center px-4 py-12">
      <p className="text-muted-foreground">Redirecting…</p>
    </main>
  );
}
