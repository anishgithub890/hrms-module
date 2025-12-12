'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, DollarSign, Search, Filter, X, MoreHorizontal } from 'lucide-react';
import { currencyApi, CurrencyExchangeRate, Company } from '@/lib/api/currency';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const exchangeRateSchema = z.object({
  fromCurrency: z.string().min(1, 'From currency is required'),
  toCurrency: z.string().min(1, 'To currency is required'),
  rate: z.number().positive('Rate must be greater than 0'),
  effectiveDate: z.string().optional(),
  source: z.string().optional(),
  companyId: z.string().nullable().optional(),
});

type ExchangeRateFormValues = z.infer<typeof exchangeRateSchema>;

const commonCurrencies = [
  { code: 'AED', name: 'UAE Dirham' },
  { code: 'USD', name: 'US Dollar' },
  { code: 'EUR', name: 'Euro' },
  { code: 'GBP', name: 'British Pound' },
  { code: 'INR', name: 'Indian Rupee' },
  { code: 'SAR', name: 'Saudi Riyal' },
  { code: 'KWD', name: 'Kuwaiti Dinar' },
  { code: 'BHD', name: 'Bahraini Dinar' },
  { code: 'OMR', name: 'Omani Rial' },
  { code: 'QAR', name: 'Qatari Riyal' },
  { code: 'JPY', name: 'Japanese Yen' },
  { code: 'CNY', name: 'Chinese Yuan' },
  { code: 'AUD', name: 'Australian Dollar' },
  { code: 'CAD', name: 'Canadian Dollar' },
  { code: 'CHF', name: 'Swiss Franc' },
];

export default function CurrencyExchangeRatesPage() {
  const [rates, setRates] = useState<CurrencyExchangeRate[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [fromCurrencyFilter, setFromCurrencyFilter] = useState<string>('all');
  const [toCurrencyFilter, setToCurrencyFilter] = useState<string>('all');
  const [companyFilter, setCompanyFilter] = useState<string>('all');
  const [isActiveFilter, setIsActiveFilter] = useState<string>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedRate, setSelectedRate] = useState<CurrencyExchangeRate | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [rateToDelete, setRateToDelete] = useState<CurrencyExchangeRate | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);

  const form = useForm<ExchangeRateFormValues>({
    resolver: zodResolver(exchangeRateSchema),
    defaultValues: {
      fromCurrency: '',
      toCurrency: '',
      rate: 0,
      effectiveDate: new Date().toISOString().split('T')[0],
      source: 'super_admin',
      companyId: null,
    },
  });

  useEffect(() => {
    fetchRates();
    fetchCompanies();
  }, [page, search, fromCurrencyFilter, toCurrencyFilter, companyFilter, isActiveFilter]);

  const fetchCompanies = async () => {
    try {
      const response = await currencyApi.getAllCompanies();
      setCompanies(response.data || []);
    } catch (error: any) {
      console.error('Error fetching companies:', error);
    }
  };

  const fetchRates = async () => {
    setLoading(true);
    try {
      const params: any = {
        page,
        limit: 10,
      };

      if (search) {
        params.search = search;
      }

      if (fromCurrencyFilter !== 'all') {
        params.fromCurrency = fromCurrencyFilter;
      }

      if (toCurrencyFilter !== 'all') {
        params.toCurrency = toCurrencyFilter;
      }

      if (companyFilter !== 'all') {
        params.companyId = companyFilter === 'global' ? 'global' : companyFilter;
      }

      if (isActiveFilter !== 'all') {
        params.isActive = isActiveFilter === 'active';
      }

      const response = await currencyApi.getAllExchangeRates(params);
      setRates(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch exchange rates');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setSelectedRate(null);
    form.reset({
      fromCurrency: '',
      toCurrency: '',
      rate: 0,
      effectiveDate: new Date().toISOString().split('T')[0],
      source: 'super_admin',
      companyId: null,
    });
    setIsDialogOpen(true);
  };

  const handleEdit = (rate: CurrencyExchangeRate) => {
    setSelectedRate(rate);
    form.reset({
      fromCurrency: rate.fromCurrency,
      toCurrency: rate.toCurrency,
      rate: rate.rate,
      effectiveDate: rate.effectiveDate ? format(new Date(rate.effectiveDate), 'yyyy-MM-dd') : '',
      source: rate.source || 'super_admin',
      companyId: rate.companyId || null,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (rate: CurrencyExchangeRate) => {
    setRateToDelete(rate);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!rateToDelete) return;

    try {
      await currencyApi.deleteExchangeRate(rateToDelete.id);
      toast.success('Exchange rate deleted successfully');
      setDeleteDialogOpen(false);
      setRateToDelete(null);
      fetchRates();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete exchange rate');
    }
  };

  const onSubmit = async (data: ExchangeRateFormValues) => {
    try {
      if (data.fromCurrency === data.toCurrency) {
        toast.error('From currency and to currency cannot be the same');
        return;
      }

      if (selectedRate) {
        await currencyApi.updateExchangeRate(selectedRate.id, {
          rate: data.rate,
          effectiveDate: data.effectiveDate,
          source: data.source,
        });
        toast.success('Exchange rate updated successfully');
      } else {
        await currencyApi.createExchangeRate({
          fromCurrency: data.fromCurrency,
          toCurrency: data.toCurrency,
          rate: data.rate,
          effectiveDate: data.effectiveDate,
          source: data.source,
          companyId: data.companyId,
        });
        toast.success('Exchange rate created successfully');
      }
      setIsDialogOpen(false);
      setSelectedRate(null);
      form.reset();
      fetchRates();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save exchange rate');
    }
  };

  const columns = [
    {
      key: 'fromCurrency',
      header: 'From Currency',
      render: (rate: CurrencyExchangeRate) => {
        const currency = commonCurrencies.find(c => c.code === rate.fromCurrency);
        return (
          <div className="flex items-center gap-2">
            <Badge variant="outline">{rate.fromCurrency}</Badge>
            {currency && <span className="text-sm text-muted-foreground">{currency.name}</span>}
          </div>
        );
      },
    },
    {
      key: 'toCurrency',
      header: 'To Currency',
      render: (rate: CurrencyExchangeRate) => {
        const currency = commonCurrencies.find(c => c.code === rate.toCurrency);
        return (
          <div className="flex items-center gap-2">
            <Badge variant="outline">{rate.toCurrency}</Badge>
            {currency && <span className="text-sm text-muted-foreground">{currency.name}</span>}
          </div>
        );
      },
    },
    {
      key: 'rate',
      header: 'Rate',
      render: (rate: CurrencyExchangeRate) => (
        <span className="font-mono font-medium">
          {Number(rate.rate).toFixed(6)}
        </span>
      ),
    },
    {
      key: 'company',
      header: 'Company',
      render: (rate: CurrencyExchangeRate) => {
        if (!rate.companyId) {
          return <Badge variant="secondary">Global</Badge>;
        }
        return (
          <span className="text-sm">
            {rate.company?.name || 'Unknown Company'}
          </span>
        );
      },
    },
    {
      key: 'effectiveDate',
      header: 'Effective Date',
      render: (rate: CurrencyExchangeRate) => (
        <span className="text-sm">
          {format(new Date(rate.effectiveDate), 'MMM dd, yyyy')}
        </span>
      ),
    },
    {
      key: 'source',
      header: 'Source',
      render: (rate: CurrencyExchangeRate) => (
        <span className="text-sm text-muted-foreground">
          {rate.source || 'N/A'}
        </span>
      ),
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (rate: CurrencyExchangeRate) => (
        <Badge variant={rate.isActive ? 'default' : 'secondary'}>
          {rate.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
  ];

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Currency Exchange Rates</h1>
            <p className="text-muted-foreground">
              Manage exchange rates for all companies or specific license holders
            </p>
          </div>
          <Button onClick={handleCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Add Exchange Rate
          </Button>
        </div>

        <div className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <Label>Search</Label>
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search currencies..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>
          <div className="w-[150px]">
            <Label>From Currency</Label>
            <Select value={fromCurrencyFilter} onValueChange={setFromCurrencyFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                {commonCurrencies.map((currency) => (
                  <SelectItem key={currency.code} value={currency.code}>
                    {currency.code}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="w-[150px]">
            <Label>To Currency</Label>
            <Select value={toCurrencyFilter} onValueChange={setToCurrencyFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                {commonCurrencies.map((currency) => (
                  <SelectItem key={currency.code} value={currency.code}>
                    {currency.code}
                  </SelectItem>
                ))}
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
                <SelectItem value="global">Global</SelectItem>
                {companies.map((company) => (
                  <SelectItem key={company.id} value={company.id}>
                    {company.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="w-[150px]">
            <Label>Status</Label>
            <Select value={isActiveFilter} onValueChange={setIsActiveFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {(search || fromCurrencyFilter !== 'all' || toCurrencyFilter !== 'all' || companyFilter !== 'all' || isActiveFilter !== 'all') && (
            <Button
              variant="outline"
              onClick={() => {
                setSearch('');
                setFromCurrencyFilter('all');
                setToCurrencyFilter('all');
                setCompanyFilter('all');
                setIsActiveFilter('all');
              }}
            >
              <X className="mr-2 h-4 w-4" />
              Clear
            </Button>
          )}
        </div>

        <DataTable
          columns={columns}
          data={rates}
          loading={loading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          pagination={{
            page,
            total,
            limit: 10,
            totalPages: Math.ceil(total / 10),
            onPageChange: setPage,
          }}
        />

        {/* Create/Edit Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>
                {selectedRate ? 'Edit Exchange Rate' : 'Create Exchange Rate'}
              </DialogTitle>
              <DialogDescription>
                {selectedRate
                  ? 'Update the exchange rate details.'
                  : 'Create a new exchange rate for global or company-specific use.'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>From Currency *</Label>
                  <Select
                    onValueChange={(value) => form.setValue('fromCurrency', value)}
                    value={form.watch('fromCurrency')}
                    disabled={!!selectedRate}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select currency" />
                    </SelectTrigger>
                    <SelectContent>
                      {commonCurrencies.map((currency) => (
                        <SelectItem key={currency.code} value={currency.code}>
                          {currency.code} - {currency.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.fromCurrency && (
                    <p className="text-sm text-destructive">
                      {form.formState.errors.fromCurrency.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>To Currency *</Label>
                  <Select
                    onValueChange={(value) => form.setValue('toCurrency', value)}
                    value={form.watch('toCurrency')}
                    disabled={!!selectedRate}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select currency" />
                    </SelectTrigger>
                    <SelectContent>
                      {commonCurrencies.map((currency) => (
                        <SelectItem key={currency.code} value={currency.code}>
                          {currency.code} - {currency.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.toCurrency && (
                    <p className="text-sm text-destructive">
                      {form.formState.errors.toCurrency.message}
                    </p>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Exchange Rate *</Label>
                <Input
                  type="number"
                  step="0.000001"
                  placeholder="0.000000"
                  {...form.register('rate', { valueAsNumber: true })}
                />
                {form.formState.errors.rate && (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.rate.message}
                  </p>
                )}
                <p className="text-sm text-muted-foreground">
                  The exchange rate from the base currency to the target currency
                </p>
              </div>
              <div className="space-y-2">
                <Label>Effective Date</Label>
                <Input
                  type="date"
                  {...form.register('effectiveDate')}
                />
                <p className="text-sm text-muted-foreground">
                  The date from which this exchange rate is effective
                </p>
              </div>
              <div className="space-y-2">
                <Label>Company</Label>
                <Select
                  onValueChange={(value) => form.setValue('companyId', value === 'global' ? null : value)}
                  value={form.watch('companyId') || 'global'}
                  disabled={!!selectedRate}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select company" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="global">Global (All Companies)</SelectItem>
                    {companies.map((company) => (
                      <SelectItem key={company.id} value={company.id}>
                        {company.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground">
                  Select a company for company-specific rates, or Global for all companies
                </p>
              </div>
              <div className="space-y-2">
                <Label>Source</Label>
                <Input
                  placeholder="e.g., super_admin, fixer.io"
                  {...form.register('source')}
                />
                <p className="text-sm text-muted-foreground">
                  The source of this exchange rate (e.g., API provider or manual entry)
                </p>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  {selectedRate ? 'Update Rate' : 'Create Rate'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Exchange Rate</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete the exchange rate from{' '}
                <strong>{rateToDelete?.fromCurrency}</strong> to{' '}
                <strong>{rateToDelete?.toCurrency}</strong>? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MainLayout>
  );
}

