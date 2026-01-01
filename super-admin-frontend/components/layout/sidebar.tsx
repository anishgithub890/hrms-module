'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store/auth-store';
import {
  LayoutDashboard,
  Building2,
  Key,
  Settings,
  LogOut,
  Shield,
  Users,
  UserCog,
  Lock,
  Bell,
  Globe,
  DollarSign,
  UserCircle,
  ChevronRight,
  FileText,
  Activity,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from '@/components/ui/sidebar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { authApi } from '@/lib/api/auth';
import { useState, useEffect } from 'react';
import * as React from 'react';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';

type MenuItem = {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  children?: MenuItem[];
};

const menuItems: MenuItem[] = [
  {
    title: 'Dashboard',
    icon: LayoutDashboard,
    href: '/dashboard',
  },
  {
    title: 'Companies',
    icon: Building2,
    href: '/companies',
  },
  {
    title: 'Users',
    icon: Users,
    href: '/users',
  },
  {
    title: 'Roles',
    icon: UserCog,
    href: '/roles',
  },
  {
    title: 'Permissions',
    icon: Lock,
    href: '/permissions',
  },
  {
    title: 'API Keys',
    icon: Key,
    href: '/api-keys',
  },
  {
    title: 'Notifications',
    icon: Bell,
    href: '/notifications',
  },
  {
    title: 'Currency Exchange Rates',
    icon: DollarSign,
    href: '/currency-exchange-rates',
  },
  {
    title: 'Audit Logs',
    icon: FileText,
    href: '/audit-logs',
  },
  {
    title: 'Licenses',
    icon: Shield,
    href: '/licenses',
  },
  {
    title: 'Login History',
    icon: Activity,
    href: '/login-history',
  },
  {
    title: 'Settings',
    icon: Settings,
    href: '/settings',
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const { state } = useSidebar();
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      logout();
      window.location.href = '/login';
    }
  };

  // Auto-expand parent items when child routes are active
  useEffect(() => {
    const newExpandedItems = new Set<string>();
    menuItems.forEach((item) => {
      if (item.children) {
        const hasActiveChild = item.children.some((child: MenuItem) => {
          const childMatches = pathname === child.href || pathname?.startsWith(child.href + '/');
          if (child.children) {
            return childMatches || child.children.some((gc: MenuItem) => pathname === gc.href || pathname?.startsWith(gc.href + '/'));
          }
          return childMatches;
        });
        if (hasActiveChild) {
          newExpandedItems.add(item.href);
        }
      }
    });
    setExpandedItems(newExpandedItems);
  }, [pathname]);

  const isItemExpanded = (item: MenuItem) => {
    if (expandedItems.has(item.href)) return true;
    if (item.children) {
      return item.children.some((child) => {
        const childMatches = pathname === child.href || pathname?.startsWith(child.href + '/');
        if (child.children) {
          return childMatches || child.children.some((gc) => pathname === gc.href || pathname?.startsWith(gc.href + '/'));
        }
        return childMatches;
      });
    }
    return false;
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild size="lg" tooltip="Super Admin">
              <Link href="/dashboard">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Shield className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">Super Admin</span>
                  <span className="truncate text-xs">Control Panel</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
              const hasChildren = item.children && item.children.length > 0;
              const isExpanded = isItemExpanded(item);

              if (hasChildren) {
                return (
                  <Collapsible
                    key={item.href}
                    asChild
                    defaultOpen={isExpanded}
                    open={isExpanded}
                    onOpenChange={(open: boolean) => {
                      setExpandedItems((prev) => {
                        const newSet = new Set(prev);
                        if (open) {
                          newSet.add(item.href);
                        } else {
                          newSet.delete(item.href);
                        }
                        return newSet;
                      });
                    }}
                  >
                    <SidebarMenuItem>
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton
                          tooltip={item.title}
                          isActive={isActive}
                          className={cn(
                            'relative',
                            isActive && 'before:absolute before:left-0 before:top-1/2 before:h-5 before:w-1 before:-translate-y-1/2 before:rounded-r-full before:bg-primary'
                          )}
                        >
                          <Icon />
                          <span>{item.title}</span>
                          <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <SidebarMenuSub>
                          {item.children?.map((child: MenuItem) => {
                            const childActive = pathname === child.href || pathname?.startsWith(child.href + '/');
                            const hasGrandChildren = child.children && child.children.length > 0;

                            if (hasGrandChildren) {
                              const childExpandedState = expandedItems.has(child.href) || childActive;
                              
                              return (
                                <Collapsible
                                  key={child.href}
                                  defaultOpen={childActive}
                                  open={childExpandedState}
                                  onOpenChange={(open: boolean) => {
                                    setExpandedItems((prev) => {
                                      const newSet = new Set(prev);
                                      if (open) {
                                        newSet.add(child.href);
                                      } else {
                                        newSet.delete(child.href);
                                      }
                                      return newSet;
                                    });
                                  }}
                                >
                                  <SidebarMenuSubItem>
                                    <CollapsibleTrigger asChild>
                                      <button
                                        type="button"
                                        data-sidebar="menu-sub-button"
                                        data-size="md"
                                        data-active={childActive}
                                        className={cn(
                                          "text-sidebar-foreground ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent active:text-sidebar-accent-foreground flex h-7 min-w-0 -translate-x-px items-center gap-2 overflow-hidden rounded-md px-2 outline-hidden focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0",
                                          "data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground",
                                          "text-sm",
                                          "group-data-[collapsible=icon]:hidden",
                                          'relative cursor-pointer w-full',
                                          childActive && 'before:absolute before:left-0 before:top-1/2 before:h-4 before:w-1 before:-translate-y-1/2 before:rounded-r-full before:bg-primary'
                                        )}
                                      >
                                        <span>{child.title}</span>
                                        <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                                      </button>
                                    </CollapsibleTrigger>
                                    <CollapsibleContent>
                                      <SidebarMenuSub>
                                        {child.children?.map((grandChild: any) => {
                                          const grandChildActive = pathname === grandChild.href || pathname?.startsWith(grandChild.href + '/');

                                          return (
                                            <SidebarMenuSubItem key={grandChild.href}>
                                              <SidebarMenuSubButton
                                                asChild
                                                isActive={grandChildActive}
                                                className={cn(
                                                  'relative',
                                                  grandChildActive && 'before:absolute before:left-0 before:top-1/2 before:h-4 before:w-1 before:-translate-y-1/2 before:rounded-r-full before:bg-primary'
                                                )}
                                              >
                                                <Link 
                                                  href={grandChild.href} 
                                                  scroll={false}
                                                  onClick={(e) => {
                                                    // Prevent sidebar from scrolling to top
                                                    const sidebarContent = document.querySelector('[data-sidebar="content"]') as HTMLElement;
                                                    if (sidebarContent) {
                                                      const currentScroll = sidebarContent.scrollTop;
                                                      requestAnimationFrame(() => {
                                                        if (sidebarContent) {
                                                          sidebarContent.scrollTop = currentScroll;
                                                        }
                                                      });
                                                    }
                                                  }}
                                                >
                                                  <span>{grandChild.title}</span>
                                                </Link>
                                              </SidebarMenuSubButton>
                                            </SidebarMenuSubItem>
                                          );
                                        })}
                                      </SidebarMenuSub>
                                    </CollapsibleContent>
                                  </SidebarMenuSubItem>
                                </Collapsible>
                              );
                            }

                            return (
                              <SidebarMenuSubItem key={child.href}>
                                <SidebarMenuSubButton
                                  asChild
                                  isActive={childActive}
                                  className={cn(
                                    'relative',
                                    childActive && 'before:absolute before:left-0 before:top-1/2 before:h-4 before:w-1 before:-translate-y-1/2 before:rounded-r-full before:bg-primary'
                                  )}
                                  onClick={(e) => {
                                    // Prevent sidebar scroll on navigation
                                    e.currentTarget.scrollIntoView({ behavior: 'instant', block: 'nearest' });
                                  }}
                                >
                                  <Link href={child.href} scroll={false}>
                                    <span>{child.title}</span>
                                  </Link>
                                </SidebarMenuSubButton>
                              </SidebarMenuSubItem>
                            );
                          })}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </SidebarMenuItem>
                  </Collapsible>
                );
              }

              return (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    tooltip={item.title}
                    isActive={isActive}
                    className={cn(
                      'relative',
                      isActive && 'before:absolute before:left-0 before:top-1/2 before:h-5 before:w-1 before:-translate-y-1/2 before:rounded-r-full before:bg-primary'
                    )}
                  >
                    <Link 
                      href={item.href} 
                      scroll={false}
                      onClick={(e) => {
                        // Prevent sidebar from scrolling to top
                        const sidebarContent = document.querySelector('[data-sidebar="content"]') as HTMLElement;
                        if (sidebarContent) {
                          const currentScroll = sidebarContent.scrollTop;
                          requestAnimationFrame(() => {
                            if (sidebarContent) {
                              sidebarContent.scrollTop = currentScroll;
                            }
                          });
                        }
                      }}
                    >
                      <Icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  tooltip={`${user?.firstName} ${user?.lastName}`}
                  size="lg"
                  className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                >
                  <Avatar className="h-8 w-8 rounded-lg">
                    <AvatarFallback className="rounded-lg">
                      {user?.firstName?.[0]}{user?.lastName?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">
                      {user?.firstName} {user?.lastName}
                    </span>
                    <span className="truncate text-xs">{user?.role?.name || 'Super Admin'}</span>
                  </div>
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
                side={state === 'collapsed' ? 'right' : 'bottom'}
                align="end"
                sideOffset={4}
              >
                <DropdownMenuLabel className="p-0 font-normal">
                  <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                    <Avatar className="h-8 w-8 rounded-lg">
                      <AvatarFallback className="rounded-lg">
                        {user?.firstName?.[0]}{user?.lastName?.[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-semibold">
                        {user?.firstName} {user?.lastName}
                      </span>
                      <span className="truncate text-xs">{user?.email}</span>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile">
                    <UserCircle className="mr-2 h-4 w-4" />
                    Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/profile/change-password">
                    <Key className="mr-2 h-4 w-4" />
                    Change Password
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/profile/two-factor">
                    <Shield className="mr-2 h-4 w-4" />
                    Two-Factor Authentication
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/profile/sessions">
                    <Globe className="mr-2 h-4 w-4" />
                    Session Control
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/settings">
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
