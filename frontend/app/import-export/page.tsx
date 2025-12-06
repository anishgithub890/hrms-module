'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Upload, Download, FileSpreadsheet, FileText, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { importExportApi, EntityType, ImportLog } from '@/lib/api/import-export';
import toast from 'react-hot-toast';
import { useAuth } from '@/hooks/use-auth';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { formatDateToLocalString } from '@/lib/utils/date';

const entityTypes: { value: EntityType; label: string }[] = [
  { value: 'lead', label: 'Leads' },
  { value: 'contact', label: 'Contacts' },
  { value: 'account', label: 'Accounts' },
  { value: 'deal', label: 'Deals' },
  { value: 'employee', label: 'Employees' },
  { value: 'attendance', label: 'Attendance' },
  { value: 'leaveRequest', label: 'Leave Requests' },
];

export default function ImportExportPage() {
  const { isCompanyAdmin, isSuperAdmin } = useAuth();
  const [selectedEntityType, setSelectedEntityType] = useState<EntityType>('lead');
  const [selectedFormat, setSelectedFormat] = useState<'xlsx' | 'csv'>('xlsx');
  const [importFile, setImportFile] = useState<File | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [importLogs, setImportLogs] = useState<ImportLog[]>([]);
  const [loading, setLoading] = useState(true);

  const canManage = isCompanyAdmin() || isSuperAdmin();

  useEffect(() => {
    if (canManage) {
      fetchImportLogs();
    }
  }, [canManage]);

  const fetchImportLogs = async () => {
    try {
      const logs = await importExportApi.getImportLogs();
      setImportLogs(logs);
    } catch (error: any) {
      console.error('Failed to fetch import logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validExtensions = ['.xlsx', '.xls', '.csv'];
      const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
      
      if (!validExtensions.includes(fileExtension)) {
        toast.error('Please select a valid Excel or CSV file');
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        toast.error('File size must be less than 10MB');
        return;
      }

      setImportFile(file);
    }
  };

  const handleImport = async () => {
    if (!importFile || !selectedEntityType) {
      toast.error('Please select a file and entity type');
      return;
    }

    setIsImporting(true);
    try {
      const result = await importExportApi.importData(importFile, selectedEntityType);
      
      if (result.failedRows > 0) {
        toast.error(`Import completed with ${result.failedRows} errors. ${result.successRows} rows imported successfully.`);
      } else {
        toast.success(`Successfully imported ${result.successRows} rows`);
      }
      
      setImportFile(null);
      // Reset file input
      const fileInput = document.getElementById('import-file') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
      
      fetchImportLogs();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to import data');
    } finally {
      setIsImporting(false);
    }
  };

  const handleExport = async () => {
    if (!selectedEntityType) {
      toast.error('Please select an entity type');
      return;
    }

    setIsExporting(true);
    try {
      const blob = await importExportApi.exportData(selectedEntityType, selectedFormat);
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${selectedEntityType}_export_${formatDateToLocalString(new Date())}.${selectedFormat}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      toast.success('Export completed successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to export data');
    } finally {
      setIsExporting(false);
    }
  };

  if (!canManage) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <p className="text-muted-foreground">You do not have permission to access this page</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Import / Export</h1>
          <p className="text-muted-foreground mt-1">
            Import data from Excel/CSV files or export data for backup and analysis
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Import Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Import Data
              </CardTitle>
              <CardDescription>
                Upload an Excel or CSV file to import data into the system
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="import-entity">Entity Type</Label>
                <Select value={selectedEntityType} onValueChange={(value) => setSelectedEntityType(value as EntityType)}>
                  <SelectTrigger id="import-entity">
                    <SelectValue placeholder="Select entity type" />
                  </SelectTrigger>
                  <SelectContent>
                    {entityTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="import-file">Select File</Label>
                <div className="flex items-center gap-2">
                  <input
                    id="import-file"
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={handleFileChange}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Supported formats: Excel (.xlsx, .xls) or CSV. Max file size: 10MB
                </p>
              </div>

              {importFile && (
                <div className="flex items-center gap-2 p-3 bg-muted rounded-md">
                  <FileSpreadsheet className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium flex-1">{importFile.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {(importFile.size / 1024).toFixed(2)} KB
                  </span>
                </div>
              )}

              <Button
                onClick={handleImport}
                disabled={!importFile || isImporting}
                className="w-full"
                size="lg"
              >
                {isImporting ? (
                  <>
                    <Clock className="mr-2 h-4 w-4 animate-spin" />
                    Importing...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    Import Data
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Export Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="h-5 w-5" />
                Export Data
              </CardTitle>
              <CardDescription>
                Export data from the system in Excel or CSV format
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="export-entity">Entity Type</Label>
                <Select value={selectedEntityType} onValueChange={(value) => setSelectedEntityType(value as EntityType)}>
                  <SelectTrigger id="export-entity">
                    <SelectValue placeholder="Select entity type" />
                  </SelectTrigger>
                  <SelectContent>
                    {entityTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="export-format">Export Format</Label>
                <Select value={selectedFormat} onValueChange={(value) => setSelectedFormat(value as 'xlsx' | 'csv')}>
                  <SelectTrigger id="export-format">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="xlsx">
                      <div className="flex items-center gap-2">
                        <FileSpreadsheet className="h-4 w-4" />
                        Excel (.xlsx)
                      </div>
                    </SelectItem>
                    <SelectItem value="csv">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        CSV (.csv)
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleExport}
                disabled={isExporting}
                className="w-full"
                size="lg"
                variant="outline"
              >
                {isExporting ? (
                  <>
                    <Clock className="mr-2 h-4 w-4 animate-spin" />
                    Exporting...
                  </>
                ) : (
                  <>
                    <Download className="mr-2 h-4 w-4" />
                    Export Data
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Import Logs */}
        <Card>
          <CardHeader>
            <CardTitle>Import History</CardTitle>
            <CardDescription>Recent import operations and their status</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <Clock className="h-8 w-8 animate-spin text-muted-foreground mx-auto" />
                <p className="text-sm text-muted-foreground mt-2">Loading import logs...</p>
              </div>
            ) : importLogs.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-sm text-muted-foreground">No import logs found</p>
              </div>
            ) : (
              <div className="space-y-4">
                {importLogs.map((log) => (
                  <div key={log.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4 flex-1">
                      <div>
                        {log.status === 'completed' ? (
                          <CheckCircle2 className="h-5 w-5 text-green-600" />
                        ) : log.status === 'failed' ? (
                          <XCircle className="h-5 w-5 text-red-600" />
                        ) : (
                          <Clock className="h-5 w-5 text-yellow-600" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{log.fileName}</span>
                          <Badge variant={log.status === 'completed' ? 'default' : log.status === 'failed' ? 'destructive' : 'secondary'}>
                            {log.status}
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">
                          {log.entityType} • {log.successRows} successful, {log.failedRows} failed out of {log.totalRows} rows
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {format(new Date(log.createdAt), 'MMM dd, yyyy HH:mm')}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}

