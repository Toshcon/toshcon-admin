"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FolderTree,
  LogOut,
  MessageSquare,
  Package,
  ShoppingCart,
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
  useSidebar,
} from "@/components/ui/sidebar";

const navigation = [
  { title: "Dashboard", href: "/", icon: LayoutDashboard },
  { title: "Products", href: "/products", icon: Package },
  { title: "Categories", href: "/categories", icon: FolderTree },
  { title: "Customer", href: "/customer", icon: Users },
  { title: "Enquiries", href: "/enquiries", icon: MessageSquare },
  { title: "Orders", href: "/orders", icon: ShoppingCart },
] as const;

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { setOpenMobile } = useSidebar();
  const activeItem = [...navigation].sort((a, b) => b.href.length - a.href.length).find((item) =>
    pathname === item.href || (item.href !== "/" && pathname.startsWith(`${item.href}/`)),
  );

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
              <SidebarMenu className="gap-1">
                {navigation.map((item) => {
                  const isActive = activeItem?.href === item.href;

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
            </nav>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t p-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              className="bg-destructive/10 text-destructive hover:bg-destructive/20 hover:text-destructive active:bg-destructive/20 active:text-destructive focus-visible:ring-destructive/40"
              onClick={() => {
                setOpenMobile(false);
                // Add session revocation when authentication is implemented.
                router.replace("/auth/login");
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
