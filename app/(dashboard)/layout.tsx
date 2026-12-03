import { Separator, SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui";
import { AdminSidebar } from "@/components/layout/admin-sidebar";
import { SidebarFallback } from "@/components/layout/sidebar-fallback";
import { Suspense } from "react";
import { requireAdminSession } from "@/lib/auth/session";

async function ProtectedDashboard({ children }: { children: React.ReactNode }) {
  await requireAdminSession();
  return children;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<p className="p-6">Loading admin…</p>}><ProtectedDashboard><SidebarProvider>
      <Suspense fallback={<SidebarFallback />}>
        <AdminSidebar />
      </Suspense>
      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-2 border-b bg-background px-4">
          <SidebarTrigger />
          <Separator
            orientation="vertical"
            className="mx-2 data-vertical:h-4 data-vertical:self-center"
          />
          <span className="text-sm font-medium">Toshcon Admin</span>
        </header>
        <div className="flex flex-1 flex-col p-4 md:p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider></ProtectedDashboard></Suspense>
  );
}
