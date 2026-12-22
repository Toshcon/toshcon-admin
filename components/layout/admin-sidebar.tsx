"use client";

import { Fragment, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  CalendarDays,
  LayoutDashboard,
  FolderTree,
  BriefcaseBusiness,
  FileText,
  LogOut,
  MessageSquare,
  Package,
  ShoppingCart,
  UserCheck,
  Users,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui";

const navigationGroups = [
  [
    { title: "Dashboard", href: "/", icon: LayoutDashboard },
  ],
  [
    { title: "Products", href: "/products", icon: Package },
    { title: "Categories", href: "/categories", icon: FolderTree },
  ],
  [
    { title: "User", href: "/user", icon: Users },
    { title: "User request", href: "/user/requests", icon: UserCheck },
    { title: "Organisation", href: "/organisations", icon: Building2 },
  ],
  [
    { title: "Enquiries", href: "/enquiries", icon: MessageSquare },
    { title: "Orders", href: "/orders", icon: ShoppingCart },
  ],
  [
    { title: "Job Posting", href: "/job-postings", icon: BriefcaseBusiness },
    { title: "Applications", href: "/applications", icon: FileText },
  ],
  [
    { title: "Event Showcase", href: "/events", icon: CalendarDays },
  ],
] as const;

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => {
    const signIn = () => router.replace("/auth/login");
    window.addEventListener("admin-session-expired", signIn);
    return () => window.removeEventListener("admin-session-expired", signIn);
  }, [router]);
  const { setOpenMobile } = useSidebar();
  const activeHref = navigationGroups.flat()
    .filter((item) => pathname === item.href || (item.href !== "/" && pathname.startsWith(`${item.href}/`)))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <Sidebar>
      <SidebarHeader className="h-16 shrink-0 justify-center border-b px-4 py-0">
        <Link
          href="/"
          aria-label="Toshcon dashboard"
          className="flex w-fit items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          onClick={() => setOpenMobile(false)}
        >
          <Image
            src="/Toshcon.png"
            alt="Toshcon"
            width={360}
            height={147}
            className="h-10 w-auto"
            preload
          />
        </Link>
      </SidebarHeader>
      <SidebarContent className="py-1">
        <SidebarGroup className="p-3">
          <SidebarGroupContent>
            <nav aria-label="Main navigation">
              {navigationGroups.map((group, index) => (
                <Fragment key={group[0].href}>
                  {index > 0 && <SidebarSeparator className="mx-0 my-3" />}
                  <SidebarMenu className="gap-1">
                    {group.map((item) => {
                      const isActive = activeHref === item.href;

                      return (
                        <SidebarMenuItem key={item.href}>
                          <SidebarMenuButton
                            isActive={isActive}
                            className="data-active:bg-primary data-active:text-primary-foreground data-active:hover:bg-primary data-active:hover:text-primary-foreground data-active:active:bg-primary data-active:active:text-primary-foreground"
                            render={
                              <Link
                                href={item.href}
                                aria-current={isActive ? "page" : undefined}
                              />
                            }
                            onClick={() => setOpenMobile(false)}
                          >
                            <item.icon />
                            <span>{item.title}</span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      );
                    })}
                  </SidebarMenu>
                </Fragment>
              ))}
            </nav>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t p-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              className="bg-destructive/10 text-destructive hover:bg-destructive/20 hover:text-destructive active:bg-destructive/20 active:text-destructive focus-visible:ring-destructive/40"
              onClick={async () => {
                setOpenMobile(false);
                const response = await fetch("/api/admin/session", { method: "DELETE" });
                if (!response.ok) return;
                router.replace("/auth/login");
                router.refresh();
              }}
            >
              <LogOut />
              <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
