/**
 * Route to Permission Mapping
 * Maps routes to required permissions for access control
 */
export const routePermissions: Record<string, {
  requiredPermissions?: string[];
  requiredModule?: string;
}> = {
  // Dashboard - accessible to all authenticated users
  '/dashboard': {},

  // CRM Routes
  '/crm': {
    requiredModule: 'crm',
    requiredPermissions: ['crm:view', 'crm:read'],
  },
  '/crm/leads': {
    requiredPermissions: ['crm:leads:view', 'crm:leads:read'],
  },
  '/crm/contacts': {
    requiredPermissions: ['crm:contacts:view', 'crm:contacts:read'],
  },
  '/crm/deals': {
    requiredPermissions: ['crm:deals:view', 'crm:deals:read'],
  },
  '/crm/accounts': {
    requiredPermissions: ['crm:accounts:view', 'crm:accounts:read'],
  },
  '/crm/activities': {
    requiredPermissions: ['crm:activities:view', 'crm:activities:read'],
  },

  // HRMS Routes
  '/hrms': {
    requiredModule: 'hrms',
    requiredPermissions: ['hrms:view', 'hrms:read'],
  },
  '/hrms/employees': {
    requiredPermissions: ['hrms:employees:view', 'hrms:employees:read'],
  },
  '/hrms/departments': {
    requiredPermissions: ['hrms:departments:view', 'hrms:departments:read'],
  },
  '/hrms/attendance': {
    requiredPermissions: ['hrms:attendance:view', 'hrms:attendance:read'],
  },
  '/hrms/leave-requests': {
    requiredPermissions: ['hrms:leave:view', 'hrms:leave:read'],
  },
  '/hrms/leave-config': {
    requiredPermissions: ['hrms:leave:config'],
  },
  '/hrms/leave-types': {
    requiredPermissions: ['hrms:leave:config'],
  },
  '/hrms/payroll': {
    requiredPermissions: ['hrms:payroll:view', 'hrms:payroll:read'],
  },

  // Admin Routes
  '/user-management': {
    requiredPermissions: ['admin:users:view', 'admin:users:read'],
  },
  '/users': {
    requiredPermissions: ['admin:users:view', 'admin:users:read'],
  },
  '/roles': {
    requiredPermissions: ['admin:roles:view', 'admin:roles:read'],
  },
  '/users/permissions': {
    requiredPermissions: ['admin:permissions:view', 'admin:permissions:read'],
  },
  '/companies': {
    requiredPermissions: ['admin:companies:view', 'admin:companies:read'],
  },
  '/notifications': {
    // No permissions required - all authenticated users can view notifications (read-only)
    // Only super admins can manage (create/edit/delete) - handled in the page component
    requiredPermissions: [],
  },
  '/import-export': {
    requiredPermissions: ['admin:import:view', 'admin:export:view'],
  },
  '/settings': {
    requiredPermissions: ['admin:settings:view', 'admin:settings:read'],
  },

  // Kanban Routes
  '/kanban': {
    requiredPermissions: ['kanban:view', 'kanban:read'],
  },
};

/**
 * Get required permissions for a route
 */
export function getRoutePermissions(pathname: string): {
  requiredPermissions?: string[];
  requiredModule?: string;
} {
  // Try exact match first
  if (routePermissions[pathname]) {
    return routePermissions[pathname];
  }

  // Try prefix match (for nested routes)
  for (const [route, permissions] of Object.entries(routePermissions)) {
    if (pathname.startsWith(route + '/') || pathname === route) {
      return permissions;
    }
  }

  // Default: no specific permissions required (but still need authentication)
  return {};
}

