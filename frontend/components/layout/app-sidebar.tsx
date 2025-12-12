'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/lib/store/auth-store';
import { usePermissions } from '@/hooks/use-permissions';
import {
  LayoutDashboard,
  Users,
  Building2,
  UserCircle,
  Calendar,
  FileText,
  Briefcase,
  TrendingUp,
  Settings,
  LogOut,
  ClipboardList,
  DollarSign,
  Download,
  Upload,
  Kanban,
  ChevronRight,
  ChevronDown,
  Key,
  Shield,
  Globe,
  Bell,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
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

const menuItems = [
  {
    title: 'Dashboard',
    icon: LayoutDashboard,
    href: '/dashboard',
    requiredPermissions: [],
    roles: ['super_admin', 'company_admin', 'manager', 'employee'],
  },
  {
    title: 'CRM',
    icon: TrendingUp,
    href: '/crm',
    requiredPermissions: ['crm:view', 'crm:read'],
    module: 'crm',
    roles: ['super_admin', 'company_admin', 'manager'],
    children: [
      { title: 'Leads', href: '/crm/leads', requiredPermissions: ['crm:leads:view', 'crm:leads:read'] },
      { title: 'Contacts', href: '/crm/contacts', requiredPermissions: ['crm:contacts:view', 'crm:contacts:read'] },
      { title: 'Deals', href: '/crm/deals', requiredPermissions: ['crm:deals:view', 'crm:deals:read'] },
      { title: 'Accounts', href: '/crm/accounts', requiredPermissions: ['crm:accounts:view', 'crm:accounts:read'] },
      { title: 'Opportunities', href: '/crm/opportunities', requiredPermissions: ['crm:opportunities:view', 'crm:opportunities:read'] },
      { title: 'Campaigns', href: '/crm/campaigns', requiredPermissions: ['crm:campaigns:view', 'crm:campaigns:read'] },
      { title: 'Sales Forecasts', href: '/crm/sales-forecasts', requiredPermissions: ['crm:sales_forecasts:view', 'crm:sales_forecasts:read'] },
      { title: 'Sales Orders', href: '/crm/sales-orders', requiredPermissions: ['crm:sales_orders:view', 'crm:sales_orders:read'] },
      { title: 'Shipments', href: '/crm/shipments', requiredPermissions: ['crm:shipments:view', 'crm:shipments:read'] },
      { title: 'Price Books', href: '/crm/price-books', requiredPermissions: ['crm:price_books:view', 'crm:price_books:read'] },
      { title: 'Territories', href: '/crm/territories', requiredPermissions: ['crm:territories:view', 'crm:territories:read'] },
      { title: 'Partners', href: '/crm/partners', requiredPermissions: ['crm:partners:view', 'crm:partners:read'] },
      { title: 'Partner Referrals', href: '/crm/partner-referrals', requiredPermissions: ['crm:partner_referrals:view', 'crm:partner_referrals:read'] },
      { title: 'Lead Scoring & Routing', href: '/crm/lead-scoring-routing', requiredPermissions: ['crm:lead_scoring:view', 'crm:lead_routing:view'] },
      { title: 'Account & Contact Relationships', href: '/crm/account-contact-relationships', requiredPermissions: ['crm:account_relationships:view', 'crm:contact_relationships:view'] },
      { title: 'Sales Processes', href: '/crm/sales-processes', requiredPermissions: ['crm:sales_processes:view'] },
      { title: 'CRM Analytics', href: '/crm/analytics', requiredPermissions: ['crm:analytics:view'] },
      { title: 'Social CRM', href: '/crm/social-crm', requiredPermissions: ['crm:social:view'] },
      { title: 'Quotes', href: '/crm/quotes', requiredPermissions: ['crm:quotes:view', 'crm:quotes:read'] },
      { title: 'Contracts', href: '/crm/contracts', requiredPermissions: ['crm:contracts:view', 'crm:contracts:read'] },
      { title: 'Cases', href: '/crm/cases', requiredPermissions: ['crm:cases:view', 'crm:cases:read'] },
      { title: 'Products', href: '/crm/products', requiredPermissions: ['crm:products:view', 'crm:products:read'] },
      { title: 'Activities', href: '/crm/activities', requiredPermissions: ['crm:activities:view', 'crm:activities:read'] },
    ],
  },
  {
    title: 'HRMS',
    icon: Users,
    href: '/hrms',
    requiredPermissions: ['hrms:view', 'hrms:read'],
    module: 'hrms',
    roles: ['super_admin', 'company_admin', 'manager'],
    children: [
      { title: 'Employees', href: '/hrms/employees', requiredPermissions: ['hrms:employees:view', 'hrms:employees:read'] },
      { title: 'Job Requisitions', href: '/hrms/job-requisitions', requiredPermissions: ['hrms:job_requisitions:view', 'hrms:job_requisitions:read'] },
      { title: 'Departments', href: '/hrms/departments', requiredPermissions: ['hrms:departments:view', 'hrms:departments:read'] },
      { title: 'Attendance', href: '/hrms/attendance', requiredPermissions: ['hrms:attendance:view', 'hrms:attendance:read'] },
      { title: 'Leave Requests', href: '/hrms/leave-requests', requiredPermissions: ['hrms:leave:view', 'hrms:leave:read'] },
      { title: 'Recruitment', href: '/hrms/recruitment', requiredPermissions: ['hrms:job_requisitions:view', 'hrms:candidates:view', 'hrms:applications:view'] },
      { title: 'Onboarding', href: '/hrms/onboarding', requiredPermissions: ['hrms:onboarding:view', 'hrms:onboarding:read'] },
      { title: 'Offboarding', href: '/hrms/offboarding', requiredPermissions: ['hrms:offboarding:view', 'hrms:offboarding:read'] },
      { title: 'Performance & Goals', href: '/hrms/performance-goals', requiredPermissions: ['hrms:performance:view', 'hrms:goals:view'] },
      { title: 'Learning Management', href: '/hrms/learning', requiredPermissions: ['hrms:learning:view', 'hrms:learning:read'] },
      { title: 'Succession & Development', href: '/hrms/succession-development', requiredPermissions: ['hrms:succession:view', 'hrms:development:view'] },
      { title: 'Compensation', href: '/hrms/compensation', requiredPermissions: ['hrms:compensation:view', 'hrms:compensation:read'] },
      { title: 'Time Tracking', href: '/hrms/time-tracking', requiredPermissions: ['hrms:time_tracking:view', 'hrms:time_tracking:read'] },
      { title: 'Shifts & Rosters', href: '/hrms/shifts-rosters', requiredPermissions: ['hrms:time_tracking:view', 'hrms:time_tracking:read'] },
      { title: 'Organizational Management', href: '/hrms/organizational-management', requiredPermissions: ['hrms:organizational:view', 'hrms:organizational:read'] },
      { title: 'Workforce Planning', href: '/hrms/workforce-planning', requiredPermissions: ['hrms:workforce_planning:view', 'hrms:workforce_planning:read'] },
      { title: 'People Analytics', href: '/hrms/people-analytics', requiredPermissions: ['hrms:people_analytics:view', 'hrms:people_analytics:read'] },
      { title: 'Contingent Workforce', href: '/hrms/contingent-workforce', requiredPermissions: ['hrms:contingent_workforce:view', 'hrms:contingent_workforce:read'] },
      { title: 'Employee Journeys', href: '/hrms/employee-journeys', requiredPermissions: ['hrms:employee_journeys:view', 'hrms:employee_journeys:read'] },
      { title: 'Knowledge Base', href: '/hrms/knowledge-base', requiredPermissions: ['hrms:knowledge_base:view', 'hrms:knowledge_base:read'] },
      { title: 'Service Center', href: '/hrms/service-center', requiredPermissions: ['hrms:service_center:view', 'hrms:service_center:read'] },
      { title: 'Travel Management', href: '/hrms/travel-management', requiredPermissions: ['hrms:travel_management:view', 'hrms:travel_management:read'] },
      { title: 'Leave Configuration', href: '/hrms/leave-config', requiredPermissions: ['hrms:leave:config'], roles: ['super_admin', 'company_admin'] },
      { title: 'Custom Leave Types', href: '/hrms/leave-types', requiredPermissions: ['hrms:leave:config'], roles: ['super_admin', 'company_admin'] },
      { title: 'Payroll', href: '/hrms/payroll', requiredPermissions: ['hrms:payroll:view', 'hrms:payroll:read'] },
      { title: 'User Management', href: '/user-management', requiredPermissions: ['admin:users:view', 'admin:users:read'], roles: ['super_admin', 'company_admin'], children: [
        { title: 'Users', href: '/users', requiredPermissions: ['admin:users:view', 'admin:users:read'] },
        { title: 'Roles', href: '/roles', requiredPermissions: ['admin:roles:view', 'admin:roles:read'] },
        { title: 'Permissions', href: '/users/permissions', requiredPermissions: ['admin:permissions:view', 'admin:permissions:read'] },
      ]},
    ],
  },
  {
    title: 'Kanban',
    icon: Kanban,
    href: '/kanban',
    requiredPermissions: ['kanban:view', 'kanban:read'],
    roles: ['super_admin', 'company_admin', 'manager'],
  },
  {
    title: 'Companies',
    icon: Building2,
    href: '/companies',
    requiredPermissions: ['admin:companies:view', 'admin:companies:read'],
    roles: ['super_admin', 'company_admin'],
  },
  {
    title: 'Notifications',
    icon: Bell,
    href: '/notifications',
    requiredPermissions: [],
    roles: ['super_admin', 'company_admin', 'manager', 'employee'],
  },
  {
    title: 'API Keys',
    icon: Key,
    href: '/api-keys',
    requiredPermissions: [],
    roles: ['super_admin', 'company_admin'],
  },
  {
    title: 'Import/Export',
    icon: Download,
    href: '/import-export',
    requiredPermissions: ['admin:import:view', 'admin:export:view'],
    roles: ['super_admin', 'company_admin'],
  },
  {
    title: 'Settings',
    icon: Settings,
    href: '/settings',
    requiredPermissions: ['admin:settings:view', 'admin:settings:read'],
    roles: ['super_admin', 'company_admin'],
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { user, logout, isSuperAdmin, isCompanyAdmin } = useAuthStore();
  const { hasPermission, hasAnyPermission, hasModuleAccess } = usePermissions();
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

  const shouldShowMenuItem = (item: any): boolean => {
    if (!user) return false;
    if (isSuperAdmin() || isCompanyAdmin()) return true;
    
    if (item.module) {
      if (hasModuleAccess(item.module)) {
        return true;
      }
      return false;
    } else if (item.requiredPermissions && item.requiredPermissions.length > 0) {
      if (hasAnyPermission(item.requiredPermissions)) {
        return true;
      }
      return false;
    }
    
    if (item.roles && item.roles.length > 0) {
      return item.roles.includes(user.role.slug);
    }
    
    return true;
  };

  const hasAnyChildPermission = (children: any[]): boolean => {
    if (!children || children.length === 0) return false;
    
    for (const child of children) {
      let childVisible = false;
      
      if (child.requiredPermissions && child.requiredPermissions.length > 0) {
        if (hasAnyPermission(child.requiredPermissions)) {
          childVisible = true;
        }
      }
      
      if (!childVisible && child.roles && child.roles.length > 0) {
        if (user && child.roles.includes(user.role.slug)) {
          childVisible = true;
        }
      }
      
      if (!childVisible && (!child.requiredPermissions || child.requiredPermissions.length === 0) && (!child.roles || child.roles.length === 0)) {
        childVisible = true;
      }
      
      if (childVisible) {
        if (child.children && child.children.length > 0) {
          if (hasAnyChildPermission(child.children)) {
            return true;
          }
        } else {
          return true;
        }
      }
    }
    
    return false;
  };

  const filterChildren = (children: any[]): any[] => {
    if (!children || children.length === 0) return [];
    
    return children
      .map((child) => {
        if (!shouldShowMenuItem(child)) {
          return null;
        }
        
        if (child.children && child.children.length > 0) {
          const filteredNestedChildren = filterChildren(child.children);
          if (filteredNestedChildren.length === 0) {
            return null;
          }
          return {
            ...child,
            children: filteredNestedChildren,
          };
        }
        
        return child;
      })
      .filter((child) => child !== null);
  };

  const filteredMenuItems = menuItems
    .map((item) => {
      if (isSuperAdmin() || isCompanyAdmin()) {
        if (item.children && item.children.length > 0) {
          const filteredChildren = filterChildren(item.children);
          return {
            ...item,
            children: filteredChildren,
          };
        }
        return item;
      }
      
      if (item.children && item.children.length > 0) {
        if (!hasAnyChildPermission(item.children)) {
          return null;
        }
        
        const filteredChildren = filterChildren(item.children);
        if (filteredChildren.length === 0) {
          return null;
        }
        return {
          ...item,
          children: filteredChildren,
        };
      }
      
      if (!shouldShowMenuItem(item)) {
        return null;
      }
      
      return item;
    })
    .filter((item) => item !== null);

  const isItemExpanded = (item: typeof menuItems[0]) => {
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
            <SidebarMenuButton asChild size="lg" tooltip="HRMS & CRM">
              <Link href="/dashboard">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Building2 className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">HRMS & CRM</span>
                  <span className="truncate text-xs">Enterprise Suite</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          {/* <SidebarGroupLabel>Navigation</SidebarGroupLabel> */}
          <SidebarMenu>
            {filteredMenuItems.map((item) => {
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
                    onOpenChange={(open) => {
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
                          {item.children?.map((child) => {
                            const childActive = pathname === child.href || pathname?.startsWith(child.href + '/');
                            const hasGrandChildren = child.children && child.children.length > 0;

                            if (!shouldShowMenuItem(child)) {
                              return null;
                            }

                            if (hasGrandChildren) {
                              const childExpandedState = expandedItems.has(child.href) || childActive;
                              
                              return (
                                <Collapsible
                                  key={child.href}
                                  defaultOpen={childActive}
                                  open={childExpandedState}
                                  onOpenChange={(open) => {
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
                                          
                                          if (!shouldShowMenuItem(grandChild)) {
                                            return null;
                                          }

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
                    <span className="truncate text-xs">{user?.role.name}</span>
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

