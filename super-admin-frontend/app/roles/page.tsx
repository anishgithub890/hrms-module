'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Building2, Users, Shield } from 'lucide-react';
import { superAdminApi, Role } from '@/lib/api/super-admin';
import { companyApi } from '@/lib/api/company';
import { Company } from '@/lib/types';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [companyFilter, setCompanyFilter] = useState<string>('all');

  useEffect(() => {
    fetchRoles();
    fetchCompanies();
  }, [page, search, companyFilter]);

  const fetchRoles = async () => {
    setLoading(true);
    try {
      const params: any = {
        page,
        limit: 10,
      };
      
      if (search) {
        params.search = search;
      }
      
      if (companyFilter !== 'all') {
        params.companyId = companyFilter;
      }

      const response = await superAdminApi.getAllRoles(params);
      setRoles(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch roles');
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      const response = await companyApi.getAllCompanies({ limit: 1000 });
      setCompanies(response.data || []);
    } catch (error: any) {
      toast.error('Failed to fetch companies');
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Role',
      render: (row: Role) => (
        <div>
          <div className="font-medium">{row.name}</div>
          <div className="text-sm text-muted-foreground">{row.slug}</div>
        </div>
      ),
    },
    {
      key: 'company',
      header: 'Company',
      render: (row: Role) => (
        row.company ? (
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-muted-foreground" />
            <span>{row.company.name}</span>
          </div>
        ) : (
          <span className="text-muted-foreground">-</span>
        )
      ),
    },
    {
      key: 'users',
      header: 'Users',
      render: (row: Role) => (
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-muted-foreground" />
          <span>{row._count?.users || 0}</span>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (row: Role) => (
        row.isSystem ? (
          <Badge variant="default">
            <Shield className="h-3 w-3 mr-1" />
            System
          </Badge>
        ) : (
          <Badge variant="outline">Custom</Badge>
        )
      ),
    },
    {
      key: 'createdAt',
      header: 'Created',
      render: (row: Role) => format(new Date(row.createdAt), 'MMM dd, yyyy'),
    },
  ];

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Role Management</h1>
          <p className="text-muted-foreground mt-1">
            View all roles across all companies
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Roles</CardTitle>
            <CardDescription>All roles defined in the system</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 mb-4">
              <div className="flex-1">
                <Input
                  type="text"
                  placeholder="Search roles..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
              <Select value={companyFilter} onValueChange={(value) => {
                setCompanyFilter(value);
                setPage(1);
              }}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Company" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Companies</SelectItem>
                  {companies.map((company) => (
                    <SelectItem key={company.id} value={company.id}>
                      {company.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <DataTable
              columns={columns}
              data={roles}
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

