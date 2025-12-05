'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Lock, Users, UserCog, Shield } from 'lucide-react';
import { superAdminApi, Permission } from '@/lib/api/super-admin';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const modules = ['crm', 'hrms', 'admin', 'kanban', 'payroll', 'leave'];

export default function PermissionsPage() {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState<string>('all');

  useEffect(() => {
    fetchPermissions();
  }, [page, search, moduleFilter]);

  const fetchPermissions = async () => {
    setLoading(true);
    try {
      const params: any = {
        page,
        limit: 10,
      };
      
      if (search) {
        params.search = search;
      }
      
      if (moduleFilter !== 'all') {
        params.module = moduleFilter;
      }

      const response = await superAdminApi.getAllPermissions(params);
      setPermissions(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch permissions');
    } finally {
      setLoading(false);
    }
  };

  const getModuleBadge = (module: string) => {
    const colors: Record<string, string> = {
      crm: 'bg-blue-500',
      hrms: 'bg-green-500',
      admin: 'bg-purple-500',
      kanban: 'bg-orange-500',
      payroll: 'bg-yellow-500',
      leave: 'bg-pink-500',
    };
    return (
      <Badge className={colors[module] || 'bg-gray-500'}>
        {module.toUpperCase()}
      </Badge>
    );
  };

  const columns = [
    {
      key: 'name',
      header: 'Permission',
      render: (row: Permission) => (
        <div>
          <div className="font-medium">{row.name}</div>
          <div className="text-sm text-muted-foreground">{row.slug}</div>
        </div>
      ),
    },
    {
      key: 'module',
      header: 'Module',
      render: (row: Permission) => getModuleBadge(row.module),
    },
    {
      key: 'usage',
      header: 'Usage',
      render: (row: Permission) => (
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">{row._count?.rolePermissions || 0}</span>
          </div>
          <div className="flex items-center gap-1">
            <UserCog className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">{row._count?.userPermissions || 0}</span>
          </div>
          <div className="flex items-center gap-1">
            <Shield className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">{row._count?.companyAdminPermissions || 0}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'createdAt',
      header: 'Created',
      render: (row: Permission) => format(new Date(row.createdAt), 'MMM dd, yyyy'),
    },
  ];

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Permission Management</h1>
          <p className="text-muted-foreground mt-1">
            View all permissions in the system
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Permissions</CardTitle>
            <CardDescription>All permissions defined in the system</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 mb-4">
              <div className="flex-1">
                <Input
                  type="text"
                  placeholder="Search permissions..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
              <Select value={moduleFilter} onValueChange={(value) => {
                setModuleFilter(value);
                setPage(1);
              }}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Module" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Modules</SelectItem>
                  {modules.map((module) => (
                    <SelectItem key={module} value={module}>
                      {module.toUpperCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <DataTable
              columns={columns}
              data={permissions}
              loading={loading}
              pagination={{
                page,
                total,
                limit: 10,
                totalPages: Math.ceil(total / 10),
                onPageChange: setPage,
              }}
            />
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}

