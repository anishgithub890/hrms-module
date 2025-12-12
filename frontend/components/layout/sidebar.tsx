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
  Menu,
  X,
  Key,
  Shield,
  Globe,
  Bell,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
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
import { useIsMobile } from '@/hooks/use-mobile';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';

const menuItems = [
  {
    title: 'Dashboard',
    icon: LayoutDashboard,
    href: '/dashboard',
    requiredPermissions: [], // Everyone can access dashboard
    roles: ['super_admin', 'company_admin', 'manager', 'employee'], // Fallback for backward compatibility
  },
  {
    title: 'CRM',
    icon: TrendingUp,
    href: '/crm',
    requiredPermissions: ['crm:view', 'crm:read'], // Show if user has any CRM permission
    module: 'crm', // Alternative: show if user has any permission in this module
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
    requiredPermissions: [], // All authenticated users can view notifications
    roles: ['super_admin', 'company_admin', 'manager', 'employee'], // All user types can view
  },
  {
    title: 'API Keys',
    icon: Key,
    href: '/api-keys',
    requiredPermissions: [], // Will be checked in the page component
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

// Create a context to share mobile sidebar state
const SidebarContext = React.createContext<{
  openMobile: () => void;
} | null>(null);

export function useSidebar() {
  const context = React.useContext(SidebarContext);
  if (!context) {
    return { openMobile: () => {} };
  }
  return context;
}

interface SidebarProps {
  isMobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
}

export function Sidebar({ isMobileOpen: externalIsMobileOpen, onMobileOpenChange }: SidebarProps = {}) {
  const pathname = usePathname();
  const { user, logout, isSuperAdmin, isCompanyAdmin } = useAuthStore();
  const { hasPermission, hasAnyPermission, hasModuleAccess } = usePermissions();
  const isMobile = useIsMobile();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [internalIsMobileOpen, setInternalIsMobileOpen] = useState(false);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  // Use external state if provided, otherwise use internal state
  const isMobileOpen = externalIsMobileOpen !== undefined ? externalIsMobileOpen : internalIsMobileOpen;
  const setIsMobileOpen = onMobileOpenChange || setInternalIsMobileOpen;

  // Auto-collapse on mobile devices
  useEffect(() => {
    if (isMobile) {
      setIsCollapsed(false); // Always show full content in mobile sheet
      if (onMobileOpenChange) {
        onMobileOpenChange(false);
      } else {
        setInternalIsMobileOpen(false);
      }
    } else {
      // On desktop, maintain user's preference or default to expanded
      setIsCollapsed(false);
    }
  }, [isMobile, onMobileOpenChange]);

  const openMobile = () => {
    if (onMobileOpenChange) {
      onMobileOpenChange(true);
    } else {
      setInternalIsMobileOpen(true);
    }
  };

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear cookies and localStorage
      logout();
      window.location.href = '/login';
    }
  };

  // Helper function to check if a menu item (or child) should be visible
  const shouldShowMenuItem = (item: any): boolean => {
    if (!user) return false;
    
    // Super Admin and Company Admin see everything
    // Company Admins have all permissions that their company users have
    if (isSuperAdmin() || isCompanyAdmin()) return true;
    
    // For regular company users, check permissions strictly
    // Check permissions first (preferred method)
    if (item.module) {
      // If module is specified, check if user has any permission in that module
      if (hasModuleAccess(item.module)) {
        return true;
      }
      // If module is specified but user doesn't have access, don't show (don't fall back to roles)
      return false;
    } else if (item.requiredPermissions && item.requiredPermissions.length > 0) {
      // Check if user has any of the required permissions
      if (hasAnyPermission(item.requiredPermissions)) {
        return true;
      }
      // If requiredPermissions is specified but user doesn't have them, don't show (don't fall back to roles)
      return false;
    }
    
    // Fallback to role-based check ONLY if no permissions/module specified (for backward compatibility)
    if (item.roles && item.roles.length > 0) {
      return item.roles.includes(user.role.slug);
    }
    
    // If no permissions or roles specified, show it (e.g., Dashboard)
    return true;
  };

  // Helper function to check if user has permission for ANY child route
  // This is critical: if NO children are accessible, parent should be hidden
  const hasAnyChildPermission = (children: any[]): boolean => {
    if (!children || children.length === 0) return false;
    
    for (const child of children) {
      // Check if this child should be visible based on permissions
      let childVisible = false;
      
      // Check permissions first (preferred method)
      if (child.requiredPermissions && child.requiredPermissions.length > 0) {
        if (hasAnyPermission(child.requiredPermissions)) {
          childVisible = true;
        }
      }
      
      // Also check roles if no permissions specified
      if (!childVisible && child.roles && child.roles.length > 0) {
        if (user && child.roles.includes(user.role.slug)) {
          childVisible = true;
        }
      }
      
      // If no permissions or roles specified, consider it visible (fallback)
      if (!childVisible && (!child.requiredPermissions || child.requiredPermissions.length === 0) && (!child.roles || child.roles.length === 0)) {
        childVisible = true;
      }
      
      if (childVisible) {
        // If child has nested children, check them recursively
        if (child.children && child.children.length > 0) {
          if (hasAnyChildPermission(child.children)) {
            return true;
          }
        } else {
          // This child is visible and has no nested children, so parent should be shown
          return true;
        }
      }
    }
    
    // No children are accessible
    return false;
  };

  // Helper function to filter children recursively
  const filterChildren = (children: any[]): any[] => {
    if (!children || children.length === 0) return [];
    
    return children
      .map((child) => {
        // Check if child should be visible
        if (!shouldShowMenuItem(child)) {
          return null;
        }
        
        // If child has nested children, filter them recursively
        if (child.children && child.children.length > 0) {
          const filteredNestedChildren = filterChildren(child.children);
          // If all nested children are filtered out, hide this child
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

  // Filter menu items and their children
  const filteredMenuItems = menuItems
    .map((item) => {
      // Super Admin and Company Admin see everything
      if (isSuperAdmin() || isCompanyAdmin()) {
        // Still filter children to show only what's relevant, but show parent
        if (item.children && item.children.length > 0) {
          const filteredChildren = filterChildren(item.children);
          return {
            ...item,
            children: filteredChildren,
          };
        }
        return item;
      }
      
      // For regular company users, check permissions strictly
      // CRITICAL: If item has children, we MUST check child permissions first
      // Even if parent has module access, if NO children are accessible, hide the parent
      if (item.children && item.children.length > 0) {
        // First check if user has permission for ANY child route
        // This is the primary check - if no children are accessible, hide parent
        if (!hasAnyChildPermission(item.children)) {
          // User has no permissions for any child route, hide the parent
          // This ensures HRMS parent is hidden if user has no HRMS child permissions
          return null;
        }
        
        // User has at least one child permission, filter children
        const filteredChildren = filterChildren(item.children);
        // Double-check: if all children are filtered out after filtering, hide the parent
        if (filteredChildren.length === 0) {
          return null;
        }
        return {
          ...item,
          children: filteredChildren,
        };
      }
      
      // For items without children, check if parent should be visible
      if (!shouldShowMenuItem(item)) {
        return null;
      }
      
      return item;
    })
    .filter((item) => item !== null);

  const toggleExpand = (href: string) => {
    setExpandedItems((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(href)) {
        newSet.delete(href);
      } else {
        newSet.add(href);
      }
      return newSet;
    });
  };

  // Auto-expand items if current path matches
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

  // Sidebar content component (reusable for both desktop and mobile)
  const SidebarContent = ({ onLinkClick }: { onLinkClick?: () => void }) => (
    <>
      {/* Logo and Toggle */}
      <div className="flex h-16 items-center border-b px-4">
        {!isCollapsed && (
          <Link href="/dashboard" className="flex items-center gap-2 flex-1" onClick={onLinkClick}>
            <Building2 className="h-6 w-6" />
            <span className="text-lg font-semibold">HRMS & CRM</span>
          </Link>
        )}
        {!isMobile && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={cn('h-8 w-8', isCollapsed && 'mx-auto')}
          >
            {isCollapsed ? <Menu className="h-4 w-4" /> : <X className="h-4 w-4" />}
          </Button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-4">
        {filteredMenuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
          const hasChildren = item.children && item.children.length > 0;
          const isExpanded = isItemExpanded(item);

          return (
            <div key={item.href}>
              <div className="flex items-center">
                {hasChildren ? (
                  <button
                    onClick={() => toggleExpand(item.href)}
                    className={cn(
                      'flex flex-1 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                    )}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    {!isCollapsed && <span className="flex-1 text-left">{item.title}</span>}
                    {!isCollapsed && (
                      <span className="ml-auto">
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </span>
                    )}
                  </button>
                ) : (
                  <Link
                    href={item.href}
                    onClick={onLinkClick}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                    )}
                    title={isCollapsed ? item.title : undefined}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    {!isCollapsed && <span>{item.title}</span>}
                  </Link>
                )}
              </div>
              {hasChildren && !isCollapsed && isExpanded && (
                <div className="ml-8 mt-1 space-y-1">
                  {item.children?.map((child) => {
                    const childActive = pathname === child.href || pathname?.startsWith(child.href + '/');
                    const hasGrandChildren = child.children && child.children.length > 0;
                    
                    // Filter children by permissions first
                    // Super Admin and Company Admin see everything (already filtered above, but double-check)
                    if (child.requiredPermissions && child.requiredPermissions.length > 0) {
                      if (!isSuperAdmin() && !isCompanyAdmin() && !hasAnyPermission(child.requiredPermissions)) {
                        return null;
                      }
                    }
                    
                    // Filter children by roles if specified (fallback)
                    if (child.roles) {
                      if (!user) return null;
                      if (!isSuperAdmin() && !isCompanyAdmin() && !child.roles.includes(user.role.slug)) {
                        return null;
                      }
                    }
                    return (
                      <div key={child.href}>
                        {hasGrandChildren ? (
                          <div>
                            <div className="text-xs font-semibold text-muted-foreground uppercase px-3 py-2">
                              {child.title}
                            </div>
                            <div className="ml-4 space-y-1">
                              {child.children?.map((grandChild: any) => {
                                const grandChildActive = pathname === grandChild.href || pathname?.startsWith(grandChild.href + '/');
                                
                                // Filter grand children by permissions first
                                // Super Admin and Company Admin see everything (already filtered above, but double-check)
                                if (grandChild.requiredPermissions && grandChild.requiredPermissions.length > 0) {
                                  if (!isSuperAdmin() && !isCompanyAdmin() && !hasAnyPermission(grandChild.requiredPermissions)) {
                                    return null;
                                  }
                                }
                                
                                // Filter grand children by roles if specified (fallback)
                                if (grandChild.roles) {
                                  if (!user) return null;
                                  if (!isSuperAdmin() && !isCompanyAdmin() && Array.isArray(grandChild.roles) && !grandChild.roles.includes(user.role.slug)) {
                                    return null;
                                  }
                                }
                                return (
                                  <Link
                                    key={grandChild.href}
                                    href={grandChild.href}
                                    onClick={onLinkClick}
                                    className={cn(
                                      'block rounded-lg px-3 py-2 text-sm transition-colors',
                                      grandChildActive
                                        ? 'bg-primary/10 text-primary font-medium'
                                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                                    )}
                                  >
                                    {grandChild.title}
                                  </Link>
                                );
                              })}
                            </div>
                          </div>
                        ) : (
                          <Link
                            href={child.href}
                            onClick={onLinkClick}
                            className={cn(
                              'block rounded-lg px-3 py-2 text-sm transition-colors',
                              childActive
                                ? 'bg-primary/10 text-primary font-medium'
                                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                            )}
                          >
                            {child.title}
                          </Link>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* User Profile */}
      <div className="border-t p-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className={cn('w-full justify-start gap-3', isCollapsed && 'justify-center')}>
              <Avatar className="h-8 w-8">
                <AvatarFallback>
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </AvatarFallback>
              </Avatar>
              {!isCollapsed && (
                <div className="flex flex-col items-start">
                  <span className="text-sm font-medium">
                    {user?.firstName} {user?.lastName}
                  </span>
                  <span className="text-xs text-muted-foreground">{user?.role.name}</span>
                </div>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/profile" onClick={onLinkClick}>
                <UserCircle className="mr-2 h-4 w-4" />
                Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/profile/change-password" onClick={onLinkClick}>
                <Key className="mr-2 h-4 w-4" />
                Change Password
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/profile/two-factor" onClick={onLinkClick}>
                <Shield className="mr-2 h-4 w-4" />
                Two-Factor Authentication
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/profile/sessions" onClick={onLinkClick}>
                <Globe className="mr-2 h-4 w-4" />
                Session Control
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/settings" onClick={onLinkClick}>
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
      </div>
    </>
  );

  // Mobile: Use Sheet component
  if (isMobile) {
    return (
      <SidebarContext.Provider value={{ openMobile }}>
        <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
          <SheetContent side="left" className="w-64 p-0">
            <SheetHeader className="sr-only">
              <SheetTitle>Navigation Menu</SheetTitle>
            </SheetHeader>
            <div className="flex h-screen flex-col">
              <SidebarContent onLinkClick={() => setIsMobileOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>
      </SidebarContext.Provider>
    );
  }

  // Desktop: Regular sidebar
  return (
    <SidebarContext.Provider value={{ openMobile }}>
      <div
        className={cn(
          'hidden md:flex h-screen flex-col border-r bg-background transition-all duration-300',
          isCollapsed ? 'w-16' : 'w-64'
        )}
      >
        <SidebarContent />
      </div>
    </SidebarContext.Provider>
  );
}

