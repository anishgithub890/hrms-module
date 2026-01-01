'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Search, Filter, X, FileText, Calendar, User, Building2 } from 'lucide-react';
import { superAdminApi, AuditLog } from '@/lib/api/super-admin';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { companyApi } from '@/lib/api/company';
import { Company } from '@/lib/types';

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [entityTypeFilter, setEntityTypeFilter] = useState<string>('all');
  const [actionFilter, setActionFilter] = useState<string>('all');
  const [companyFilter, setCompanyFilter] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [companies, setCompanies] = useState<Company[]>([]);

  useEffect(() => {
    fetchLogs();
    fetchCompanies();
  }, [page, entityTypeFilter, actionFilter, companyFilter, startDate, endDate]);

  const fetchCompanies = async () => {
    try {
      const response = await companyApi.getAllCompanies({ limit: 1000 });
      setCompanies(response.data || []);
    } catch (error: any) {
      console.error('Error fetching companies:', error);
    }
  };

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params: any = {
        page,
        limit: 10,
      };

      if (entityTypeFilter !== 'all') {
        params.entityType = entityTypeFilter;
      }

      if (actionFilter !== 'all') {
        params.action = actionFilter;
      }

      if (companyFilter !== 'all') {
        params.companyId = companyFilter;
      }

      if (startDate) {
        params.startDate = startDate;
      }

      if (endDate) {
        params.endDate = endDate;
      }

      const response = await superAdminApi.getAllAuditLogs(params);
      setLogs(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch audit logs');
    } finally {
      setLoading(false);
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'create':
        return 'default';
      case 'update':
        return 'secondary';
      case 'delete':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const columns = [
    {
      key: 'action',
      header: 'Action',
      render: (log: AuditLog) => (
        <Badge variant={getActionColor(log.action)}>
          {log.action.toUpperCase()}
        </Badge>
      ),
    },
    {
      key: 'entityType',
      header: 'Entity Type',
      render: (log: AuditLog) => (
        <span className="font-medium">{log.entityType}</span>
      ),
    },
    {
      key: 'user',
      header: 'User',
      render: (log: AuditLog) => (
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-muted-foreground" />
          <div>
            <p className="text-sm font-medium">
              {log.user?.firstName} {log.user?.lastName}
            </p>
            <p className="text-xs text-muted-foreground">{log.user?.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'company',
      header: 'Company',
      render: (log: AuditLog) => (
        <div className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm">{log.company?.name || 'Unknown'}</span>
        </div>
      ),
    },
    {
      key: 'fieldName',
      header: 'Field',
      render: (log: AuditLog) => (
        <span className="text-sm text-muted-foreground">
          {log.fieldName || 'N/A'}
        </span>
      ),
    },
    {
      key: 'ipAddress',
      header: 'IP Address',
      render: (log: AuditLog) => (
        <span className="text-sm font-mono text-muted-foreground">
          {log.ipAddress || 'N/A'}
        </span>
      ),
    },
    {
      key: 'createdAt',
      header: 'Date',
      render: (log: AuditLog) => (
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm">
            {format(new Date(log.createdAt), 'MMM dd, yyyy HH:mm')}
          </span>
        </div>
      ),
    },
  ];

  const entityTypes = [
    'User', 'Company', 'Employee', 'Lead', 'Contact', 'Deal', 'Account',
    'Role', 'Permission', 'Department', 'Attendance', 'LeaveRequest', 'Payroll',
  ];

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Audit Logs</h1>
            <p className="text-muted-foreground">
              Comprehensive activity tracking across all companies
            </p>
          </div>
          <Button onClick={fetchLogs} variant="outline">
            <FileText className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>

        <div className="flex flex-wrap gap-4 items-end">
          <div className="w-[200px]">
            <Label>Entity Type</Label>
            <Select value={entityTypeFilter} onValueChange={setEntityTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                {entityTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="w-[150px]">
            <Label>Action</Label>
            <Select value={actionFilter} onValueChange={setActionFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="create">Create</SelectItem>
                <SelectItem value="update">Update</SelectItem>
                <SelectItem value="delete">Delete</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-[200px]">
            <Label>Company</Label>
            <Select value={companyFilter} onValueChange={setCompanyFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                {companies.map((company) => (
                  <SelectItem key={company.id} value={company.id}>
                    {company.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="w-[180px]">
            <Label>Start Date</Label>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="w-[180px]">
            <Label>End Date</Label>
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          {(entityTypeFilter !== 'all' || actionFilter !== 'all' || companyFilter !== 'all' || startDate || endDate) && (
            <Button
              variant="outline"
              onClick={() => {
                setEntityTypeFilter('all');
                setActionFilter('all');
                setCompanyFilter('all');
                setStartDate('');
                setEndDate('');
              }}
            >
              <X className="mr-2 h-4 w-4" />
              Clear
            </Button>
          )}
        </div>

        <DataTable
          columns={columns}
          data={logs}
          loading={loading}
          pagination={{
            page,
            total,
            limit: 10,
            totalPages: Math.ceil(total / 10),
            onPageChange: setPage,
          }}
        />
      </div>
    </MainLayout>
  );
}

