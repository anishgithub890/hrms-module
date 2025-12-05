'use client';

import React, { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, User as UserIcon, UserPlus, DollarSign, TrendingUp, MessageSquare, Share2 } from 'lucide-react';
import { crmApi } from '@/lib/api/crm';
import { authApi } from '@/lib/api/auth';
import { Lead, User } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useCurrency } from '@/lib/contexts/currency-context';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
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
import { LeadForm } from '@/components/crm/lead-form';
import { LeadFollowupList } from '@/components/crm/lead-followup-list';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/use-auth';
import { useRealtime } from '@/lib/contexts/realtime-context';
import { LeadFollowup } from '@/lib/types';
import { MultiSelect } from '@/components/ui/multi-select';
import { PermissionGuard } from '@/components/auth/permission-guard';

export default function LeadsPage() {
  const { formatCurrency, currency: defaultCurrency, currencies, convertCurrency, getExchangeRate, isLoading: currencyLoading, reloadCurrency } = useCurrency();
  const { user: currentUser } = useAuth();
  const { subscribe, isConnected } = useRealtime();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [leadToDelete, setLeadToDelete] = useState<Lead | null>(null);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [leadToAssign, setLeadToAssign] = useState<Lead | null>(null);
  const [delegateDialogOpen, setDelegateDialogOpen] = useState(false);
  const [leadToDelegate, setLeadToDelegate] = useState<Lead | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string>('unassigned');
  const [delegatedUserIds, setDelegatedUserIds] = useState<string[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [latestFollowups, setLatestFollowups] = useState<Record<string, LeadFollowup>>({});
  const [leadFollowups, setLeadFollowups] = useState<Record<string, LeadFollowup[]>>({});
  const [followupDialogOpen, setFollowupDialogOpen] = useState(false);
  const [leadForFollowup, setLeadForFollowup] = useState<Lead | null>(null);
  
  // Display currency should always match company's currency setting from Settings page
  // Use defaultCurrency from context, which should be the company's currency setting
  const [convertedAmounts, setConvertedAmounts] = useState<Record<string, number>>({});
  const [converting, setConverting] = useState(false);
  const [currencyUpdateKey, setCurrencyUpdateKey] = useState(0);
  
  // Track previous currency to detect actual changes
  const prevCurrencyRef = React.useRef<string | null>(null);
  
  // Display currency - only depends on defaultCurrency, not on update key
  // The update key is only used to trigger re-conversion, not to change the display currency
  const displayCurrency = React.useMemo(() => {
    return defaultCurrency || 'AED';
  }, [defaultCurrency]);
  
  // Debug: Log when currency changes
  useEffect(() => {
    console.log('Currency context - defaultCurrency:', defaultCurrency);
    console.log('Currency context - isLoading:', currencyLoading);
    console.log('Display currency:', displayCurrency);
  }, [defaultCurrency, currencyLoading, displayCurrency]);
  
  // Force re-render when currency changes by updating a key
  useEffect(() => {
    if (defaultCurrency && prevCurrencyRef.current !== defaultCurrency) {
      const previousCurrency = prevCurrencyRef.current;
      prevCurrencyRef.current = defaultCurrency;
      console.log('Currency changed, updating key. Previous:', previousCurrency, 'New currency:', defaultCurrency);
      setCurrencyUpdateKey(prev => prev + 1);
      // Clear converted amounts to force re-conversion
      setConvertedAmounts({});
    } else if (!prevCurrencyRef.current && defaultCurrency) {
      // Initialize on first load
      prevCurrencyRef.current = defaultCurrency;
    }
  }, [defaultCurrency]);
  
  // Removed polling - currency updates are handled by event listeners only
  // Polling was causing unnecessary refreshes
  
  // Listen for currency updates from settings page and force refresh
  // Only reload when currency actually changes, not on every render
  useEffect(() => {
    if (!reloadCurrency) return;

    let isHandling = false; // Prevent multiple simultaneous updates

    const handleCurrencyUpdate = async () => {
      if (isHandling) {
        console.log('Currency update already in progress, skipping...');
        return;
      }
      
      isHandling = true;
      console.log('Currency update event received, reloading currency...');
      
      try {
        // Single reload with a small delay to ensure API update is complete
        await new Promise(resolve => setTimeout(resolve, 300));
        await reloadCurrency();
        console.log('Currency reloaded');
        
        // The currency change detection in the other useEffect will handle the update
      } catch (error) {
        console.error('Failed to reload currency:', error);
      } finally {
        isHandling = false;
      }
    };

    const handleStorageChange = async (e: StorageEvent) => {
      if (e.key === 'currency_updated' && !isHandling) {
        console.log('Storage event: currency updated');
        await handleCurrencyUpdate();
      }
    };

    window.addEventListener('currencyUpdated', handleCurrencyUpdate);
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('currencyUpdated', handleCurrencyUpdate);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [reloadCurrency]); // Removed defaultCurrency from dependencies to prevent re-subscription

  const fetchLatestFollowups = async (leadIds: string[]) => {
    try {
      const followupsMap: Record<string, LeadFollowup> = {};
      await Promise.all(
        leadIds.map(async (leadId) => {
          try {
            const response = await crmApi.getLatestLeadFollowup(leadId);
            // API client returns ApiResponse, so access response.data
            if (response?.data) {
              followupsMap[leadId] = response.data;
            }
          } catch (error: any) {
            // Follow-up might not exist (404) or network error - ignore silently
            if (error?.response?.status !== 404) {
              console.warn(`Failed to fetch latest follow-up for lead ${leadId}:`, error?.message);
            }
          }
        })
      );
      setLatestFollowups(followupsMap);
    } catch (error) {
      console.error('Error fetching latest follow-ups:', error);
    }
  };

  const fetchLeadFollowups = async (leadId: string) => {
    try {
      const response = await crmApi.getLeadFollowups(leadId);
      // API client returns ApiResponse, so access response.data
      if (response?.data) {
        setLeadFollowups((prev) => ({
          ...prev,
          [leadId]: response.data || [],
        }));
      } else {
        // No data in response, set empty array
        setLeadFollowups((prev) => ({
          ...prev,
          [leadId]: [],
        }));
      }
    } catch (error: any) {
      // If 404, it means no follow-ups exist yet - that's okay
      if (error?.response?.status === 404) {
        setLeadFollowups((prev) => ({
          ...prev,
          [leadId]: [],
        }));
      } else if (error?.code === 'ERR_NETWORK' || error?.message === 'Network Error') {
        // Network error - might be backend not running or Prisma client not generated
        console.warn('Network error fetching follow-ups. Make sure backend is running and Prisma client is generated.');
        setLeadFollowups((prev) => ({
          ...prev,
          [leadId]: [],
        }));
      } else {
        console.error('Error fetching follow-ups:', error);
        // Set empty array on error to prevent UI issues
        setLeadFollowups((prev) => ({
          ...prev,
          [leadId]: [],
        }));
      }
    }
  };

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const response = await crmApi.getLeads({
        page,
        limit: 10,
        search,
      });
      const leadsData = response.data || [];
      // Map delegations to delegatedUsers for frontend
      const mappedLeads = leadsData.map((lead: any) => ({
        ...lead,
        delegatedUsers: lead.delegations?.map((d: any) => d.user) || [],
      }));
      setLeads(mappedLeads);
      setTotal(response.pagination?.total || 0);
      
      // Fetch latest follow-ups for all leads
      if (leadsData.length > 0) {
        fetchLatestFollowups(leadsData.map((l: Lead) => l.id));
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch leads');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [page, search]);

  // Convert amounts to display currency (company's currency setting) using exchange rates
  // This ensures all amounts are displayed in the currency selected in Settings page
  // When currency changes in Settings, this effect automatically converts all amounts
  useEffect(() => {
    const convertAllAmounts = async () => {
      if (!displayCurrency || leads.length === 0) {
        setConvertedAmounts({});
        return;
      }

      setConverting(true);
      const converted: Record<string, number> = {};
      const exchangeRates: Record<string, number> = {};

      try {
        // Convert each lead's value to display currency (company's currency setting from Settings page)
        // The displayCurrency is always the company's default currency from Settings
        for (const lead of leads) {
          if (!lead.value) continue;

          // Use lead's currency (should always be set from company default)
          // If not set, fallback to company's default currency
          const leadCurrency = lead.currency || defaultCurrency;
          
          // Ensure we're using the company's currency setting
          // All leads should be saved in company's default currency
          
          // If lead currency is same as display currency (company setting), no conversion needed
          if (leadCurrency === displayCurrency) {
            converted[lead.id] = Number(lead.value);
            exchangeRates[lead.id] = 1;
            console.log(`Lead ${lead.id}: Same currency (${leadCurrency}), no conversion needed`);
            continue;
          }

          // Convert from lead's currency to display currency using exchange rate
          try {
            // Get exchange rate first to show it in logs
            let rate: number;
            try {
              console.log(`Fetching exchange rate: ${leadCurrency} -> ${displayCurrency}`);
              rate = await getExchangeRate(leadCurrency, displayCurrency);
              console.log(`✅ Exchange rate received: ${rate} for ${leadCurrency} -> ${displayCurrency}`);
              
              // If rate is 1, it means no conversion (same currency or rate not configured)
              if (rate === 1 && leadCurrency !== displayCurrency) {
                console.warn(`⚠️ Exchange rate is 1 but currencies differ (${leadCurrency} -> ${displayCurrency}). Rate may not be configured.`);
                // Don't show toast here - will be handled at the end if needed
              }
              
              exchangeRates[lead.id] = rate;
            } catch (rateError: any) {
              // If exchange rate not found (404), use rate 1 (don't show toast here - will be handled at the end)
              if (rateError.response?.status === 404) {
                console.error(`❌ Exchange rate not found (404) for ${leadCurrency} -> ${displayCurrency}`);
                console.warn(`Using rate 1 (no conversion will happen). Please configure exchange rates in the system.`);
                rate = 1;
                exchangeRates[lead.id] = 1;
              } else {
                console.error(`Error getting exchange rate:`, rateError);
                rate = 1; // Fallback to 1 on any error
                exchangeRates[lead.id] = 1;
              }
            }
            
            // Convert using the exchange rate
            let convertedValue: number;
            const originalAmount = Number(lead.value);
            
            try {
              console.log(`Converting ${originalAmount} ${leadCurrency} to ${displayCurrency} using rate ${rate}`);
              convertedValue = await convertCurrency(
                originalAmount,
                leadCurrency,
                displayCurrency
              );
              console.log(`Conversion API result: ${convertedValue} ${displayCurrency}`);
              
              // Verify the conversion makes sense - if API returns same value but rate is not 1, recalculate
              if (Math.abs(convertedValue - originalAmount) < 0.01 && rate !== 1) {
                console.warn(`⚠️ Conversion API returned same value (${convertedValue}) but rate is ${rate}, recalculating manually`);
                convertedValue = originalAmount * rate;
                console.log(`Recalculated: ${originalAmount} * ${rate} = ${convertedValue}`);
              }
            } catch (convertError: any) {
              // If conversion fails (e.g., 404), calculate manually using rate
              if (convertError.response?.status === 404) {
                console.warn(`Conversion API failed for ${leadCurrency} to ${displayCurrency}, calculating manually`);
                convertedValue = originalAmount * rate;
                console.log(`Manual calculation: ${originalAmount} * ${rate} = ${convertedValue}`);
              } else {
                console.error(`Error converting currency:`, convertError);
                // Fallback to manual calculation
                convertedValue = originalAmount * rate;
                console.log(`Fallback calculation: ${originalAmount} * ${rate} = ${convertedValue}`);
              }
            }
            
            // Ensure we have a valid number and it's different from original (if rate is not 1)
            if (isNaN(convertedValue) || !isFinite(convertedValue)) {
              console.error(`Invalid converted value: ${convertedValue}, using original value`);
              converted[lead.id] = originalAmount;
            } else {
              // Always use the calculated value, even if rate is 1 (for consistency)
              converted[lead.id] = convertedValue;
              console.log(`✅ Final converted value for lead ${lead.id}: ${originalAmount} ${leadCurrency} = ${convertedValue} ${displayCurrency} (rate: ${rate})`);
            }
            
            console.log(
              `✅ Converted lead ${lead.id}: ${lead.value} ${leadCurrency} = ${converted[lead.id]} ${displayCurrency} (rate: ${rate.toFixed(4)})`
            );
          } catch (error: any) {
            console.error(`❌ Failed to convert lead ${lead.id} from ${leadCurrency} to ${displayCurrency}:`, error);
            // Keep original value if conversion fails completely
            converted[lead.id] = Number(lead.value);
            exchangeRates[lead.id] = 1;
          }
        }
        setConvertedAmounts(converted);
        console.log('✅ All amounts converted. Display currency:', displayCurrency);
        console.log('📊 Converted amounts summary:', Object.keys(converted).length, 'leads processed');
        console.log('📋 Converted amounts details:', converted);
        
        // Verify conversions were actually made (amounts changed)
        const conversionDetails = leads.map(lead => {
          const leadCurrency = lead.currency || defaultCurrency;
          const originalValue = Number(lead.value);
          const convertedValue = converted[lead.id];
          const needsConversion = leadCurrency !== displayCurrency;
          const actuallyConverted = needsConversion && convertedValue !== undefined && convertedValue !== originalValue;
          return {
            leadId: lead.id,
            original: originalValue,
            originalCurrency: leadCurrency,
            converted: convertedValue,
            displayCurrency,
            needsConversion,
            actuallyConverted
          };
        });
        console.log('🔄 Conversion details:', conversionDetails);
        
        // Show success message only when currency actually changed (not on every render)
        const hasConversions = conversionDetails.some(detail => detail.actuallyConverted);
        const currencyChanged = prevCurrencyRef.current !== null && prevCurrencyRef.current !== displayCurrency;
        
        // Only show toast if currency actually changed (not on initial load or repeated renders)
        if (currencyChanged && hasConversions) {
          toast.success(`Amounts converted to ${displayCurrency} using exchange rates`, { id: 'currency-converted' });
        } else if (currencyChanged && !hasConversions && leads.length > 0) {
          // Warn if no conversions happened but currency changed
          console.warn('Currency changed but no conversions were made. Check if exchange rates are configured.');
          const allSameCurrency = leads.every(lead => {
            const leadCurrency = lead.currency || defaultCurrency;
            return leadCurrency === displayCurrency;
          });
          if (!allSameCurrency) {
            toast.error('Exchange rates not found. Amounts not converted. Please configure exchange rates in the system.', { id: 'currency-error' });
          }
        }
      } catch (error) {
        console.error('Failed to convert amounts:', error);
        // Only show error toast if currency actually changed
        const currencyChanged = prevCurrencyRef.current !== null && prevCurrencyRef.current !== displayCurrency;
        if (currencyChanged) {
          toast.error('Failed to convert some amounts. Please check exchange rates are configured.', { id: 'conversion-error' });
        }
      } finally {
        setConverting(false);
      }
    };

    convertAllAmounts();
  }, [displayCurrency, leads, convertCurrency, getExchangeRate, defaultCurrency, currencyUpdateKey]); // Add currencyUpdateKey to force re-conversion
  
  // Debug: Log when conversion should happen
  useEffect(() => {
    console.log('Conversion effect dependencies changed:', {
      displayCurrency,
      leadsCount: leads.length,
      currencyUpdateKey,
      defaultCurrency
    });
  }, [displayCurrency, leads.length, currencyUpdateKey, defaultCurrency]);

  // Subscribe to real-time lead updates
  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('lead.created', (event) => {
      if (event.companyId === currentUser?.companyId) {
        setLeads((prev) => {
          if (prev.find((l) => l.id === event.entityId)) return prev;
          return [event.data, ...prev];
        });
        toast.success('New lead added');
      }
    });

    const unsubscribeUpdated = subscribe('lead.updated', (event) => {
      if (event.companyId === currentUser?.companyId) {
        setLeads((prev) =>
          prev.map((l) => (l.id === event.entityId ? event.data : l))
        );
        if (selectedLead?.id === event.entityId) {
          setSelectedLead(event.data);
        }
      }
    });

    const unsubscribeDeleted = subscribe('lead.deleted', (event) => {
      if (event.companyId === currentUser?.companyId) {
        setLeads((prev) => prev.filter((l) => l.id !== event.entityId));
        if (selectedLead?.id === event.entityId) {
          setSelectedLead(null);
          setIsDialogOpen(false);
        }
        toast.success('Lead deleted');
      }
    });

    const unsubscribeConverted = subscribe('lead.converted', (event) => {
      if (event.companyId === currentUser?.companyId) {
        setLeads((prev) =>
          prev.map((l) => (l.id === event.entityId ? event.data : l))
        );
        toast.success('Lead converted');
      }
    });

    const unsubscribeFollowupCreated = subscribe('lead_followup.created', (event) => {
      if (event.companyId === currentUser?.companyId) {
        const leadId = event.data.leadId;
        fetchLatestFollowups([leadId]);
        if (selectedLead?.id === leadId) {
          fetchLeadFollowups(leadId);
        }
        toast.success('New follow-up added');
      }
    });

    const unsubscribeFollowupUpdated = subscribe('lead_followup.updated', (event) => {
      if (event.companyId === currentUser?.companyId) {
        const leadId = event.data.leadId;
        fetchLatestFollowups([leadId]);
        if (selectedLead?.id === leadId) {
          fetchLeadFollowups(leadId);
        }
      }
    });

    const unsubscribeFollowupDeleted = subscribe('lead_followup.deleted', (event) => {
      if (event.companyId === currentUser?.companyId) {
        const leadId = event.data.leadId;
        fetchLatestFollowups([leadId]);
        if (selectedLead?.id === leadId) {
          fetchLeadFollowups(leadId);
        }
        toast.success('Follow-up deleted');
      }
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
      unsubscribeConverted();
      unsubscribeFollowupCreated();
      unsubscribeFollowupUpdated();
      unsubscribeFollowupDeleted();
    };
  }, [isConnected, subscribe, currentUser?.companyId, selectedLead]);

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const response = await authApi.getCompanyUsers({ page: 1, limit: 100 });
      const usersList = response.data || [];
      
      // Filter out current user and show all other company users
      const allUsers = usersList.filter(user => {
        if (!currentUser) {
          return true;
        }
        
        // Exclude current user's own account
        if (user.id === currentUser.id || user.email === currentUser.email) {
          return false;
        }
        
        return true;
      });
      
      setUsers(allUsers);
    } catch (error: any) {
      console.error('Failed to fetch users:', error);
      toast.error(error.response?.data?.message || 'Failed to load users');
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    if (assignDialogOpen || delegateDialogOpen) {
      fetchUsers();
    }
  }, [assignDialogOpen, delegateDialogOpen]);

  const handleDeleteClick = (lead: Lead) => {
    setLeadToDelete(lead);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!leadToDelete) return;

    try {
      await crmApi.deleteLead(leadToDelete.id);
      toast.success('Lead deleted successfully');
      setDeleteDialogOpen(false);
      setLeadToDelete(null);
      fetchLeads();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete lead');
    }
  };

  const handleEdit = async (lead: Lead) => {
    setSelectedLead(lead);
    setIsDialogOpen(true);
    // Fetch follow-ups for this lead (don't await to prevent blocking UI)
    fetchLeadFollowups(lead.id).catch((error) => {
      console.error('Failed to fetch follow-ups:', error);
    });
  };

  const handleCreate = () => {
    setSelectedLead(null);
    setIsDialogOpen(true);
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setSelectedLead(null);
    fetchLeads();
  };

  const handleAssignClick = (lead: Lead) => {
    setLeadToAssign(lead);
    setSelectedUserId(lead.assignedToId || 'unassigned');
    setAssignDialogOpen(true);
  };

  const handleAssignConfirm = async () => {
    if (!leadToAssign) return;

    try {
      await crmApi.updateLead(leadToAssign.id, {
        assignedToId: selectedUserId === 'unassigned' ? undefined : selectedUserId,
      });
      toast.success('Lead assigned successfully');
      setAssignDialogOpen(false);
      setLeadToAssign(null);
      setSelectedUserId('unassigned');
      fetchLeads();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to assign lead');
    }
  };

  const handleDelegateClick = (lead: Lead) => {
    setLeadToDelegate(lead);
    // Initialize with existing delegated user IDs
    const existingDelegatedIds = lead.delegatedUsers?.map(u => u.id) || [];
    setDelegatedUserIds(existingDelegatedIds);
    setDelegateDialogOpen(true);
  };

  // Reset delegatedUserIds when dialog closes
  React.useEffect(() => {
    if (!delegateDialogOpen && leadToDelegate) {
      const existingDelegatedIds = leadToDelegate.delegatedUsers?.map(u => u.id) || [];
      setDelegatedUserIds(existingDelegatedIds);
    }
  }, [delegateDialogOpen, leadToDelegate]);

  // Convert users to string array format for MultiSelect
  const userOptions: string[] = React.useMemo(() => {
    return users.map((user) => `${user.firstName} ${user.lastName}`);
  }, [users]);

  // Create a map from user name to user ID for conversion
  const userNameToIdMap = React.useMemo(() => {
    const map: Record<string, string> = {};
    users.forEach((user) => {
      map[`${user.firstName} ${user.lastName}`] = user.id;
    });
    return map;
  }, [users]);

  // Convert selected user IDs to user names for display
  const selectedUserNames = React.useMemo(() => {
    return delegatedUserIds
      .map((id) => {
        const user = users.find((u) => u.id === id);
        return user ? `${user.firstName} ${user.lastName}` : null;
      })
      .filter((name): name is string => name !== null);
  }, [delegatedUserIds, users]);

  const handleDelegateConfirm = async () => {
    if (!leadToDelegate) return;

    try {
      // Update lead with delegated user IDs array
      await crmApi.updateLead(leadToDelegate.id, {
        delegatedUserIds: delegatedUserIds,
      } as any);
      toast.success('Lead delegated successfully');
      setDelegateDialogOpen(false);
      setLeadToDelegate(null);
      setDelegatedUserIds([]);
      fetchLeads();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delegate lead');
    }
  };

  const handleFollowupClick = (lead: Lead) => {
    setLeadForFollowup(lead);
    setFollowupDialogOpen(true);
    // Fetch followups for this lead
    fetchLeadFollowups(lead.id).catch((error) => {
      console.error('Failed to fetch follow-ups:', error);
    });
  };

  const handleFollowupUpdate = () => {
    if (leadForFollowup) {
      // Refresh followups for this lead
      fetchLeadFollowups(leadForFollowup.id).catch((error) => {
        console.error('Failed to fetch follow-ups:', error);
      });
      // Refresh latest followups
      fetchLatestFollowups([leadForFollowup.id]).catch((error) => {
        console.error('Failed to fetch latest follow-up:', error);
      });
      // Refresh leads list to update latest followup in table
      fetchLeads();
    }
  };

  const columns = [
    {
      key: 'firstName',
      header: 'Name',
      render: (row: Lead) => (
        <div>
          <div className="font-medium">{row.firstName} {row.lastName}</div>
          {row.email && (
            <div className="text-sm text-muted-foreground">{row.email}</div>
          )}
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (row: Lead) => row.phone || '-',
    },
    {
      key: 'companyName',
      header: 'Company',
      render: (row: Lead) => row.companyName || '-',
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: Lead) => {
        const latest = latestFollowups[row.id];
        // If there's a latest followup, show its status, otherwise show lead status
        const displayStatus = latest?.status || row.status || 'new';
        
        // Enterprise status color mapping
        const getStatusVariant = (status: string) => {
          switch (status?.toLowerCase()) {
            case 'completed':
            case 'converted':
              return 'default'; // Green
            case 'scheduled':
            case 'qualified':
            case 'in-progress':
            case 'active':
              return 'secondary'; // Blue
            case 'cancelled':
            case 'lost':
            case 'closed':
              return 'outline'; // Gray
            case 'missed':
            case 'overdue':
              return 'destructive'; // Red
            case 'waiting-response':
            case 'on-hold':
            case 'pending':
              return 'outline'; // Yellow/Gray
            case 'contacted':
            case 'new':
            default:
              return 'outline';
          }
        };

        const getStatusColor = (status: string) => {
          switch (status?.toLowerCase()) {
            case 'completed':
              return 'bg-green-100 text-green-800 border-green-200';
            case 'scheduled':
              return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'in-progress':
              return 'bg-indigo-100 text-indigo-800 border-indigo-200';
            case 'waiting-response':
              return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'on-hold':
              return 'bg-orange-100 text-orange-800 border-orange-200';
            case 'missed':
            case 'overdue':
              return 'bg-red-100 text-red-800 border-red-200';
            case 'cancelled':
              return 'bg-gray-100 text-gray-800 border-gray-200';
            case 'qualified':
              return 'bg-purple-100 text-purple-800 border-purple-200';
            case 'converted':
              return 'bg-emerald-100 text-emerald-800 border-emerald-200';
            case 'lost':
              return 'bg-slate-100 text-slate-800 border-slate-200';
            case 'contacted':
              return 'bg-cyan-100 text-cyan-800 border-cyan-200';
            case 'new':
            default:
              return 'bg-gray-100 text-gray-800 border-gray-200';
          }
        };

        // Format status text for display
        const formatStatus = (status: string) => {
          return status
            .split('-')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
        };

        return (
          <div className="space-y-1">
            <Badge 
              variant={getStatusVariant(displayStatus)}
              className={`${getStatusColor(displayStatus)} font-medium`}
            >
              {formatStatus(displayStatus)}
            </Badge>
            {latest && (
              <div className="text-xs text-muted-foreground">
                {latest.type} • {format(new Date(latest.createdAt), 'MMM dd')}
              </div>
            )}
            {!latest && row.status && (
              <div className="text-xs text-muted-foreground">
                Lead Status
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: 'value',
      header: 'Value',
      render: (row: Lead) => {
        if (!row.value) return '-';
        
        const leadCurrency = row.currency || defaultCurrency;
        // Check if this lead's currency differs from display currency (company setting)
        const needsConversion = leadCurrency !== displayCurrency;
        
        // Use converted amount if available and conversion was needed, otherwise use original
        // IMPORTANT: Always use converted amount when available
        const originalValue = Number(row.value);
        let amount: number;
        
        if (needsConversion && convertedAmounts[row.id] !== undefined) {
          amount = convertedAmounts[row.id];
          console.log(`[DISPLAY] Lead ${row.id}: Using CONVERTED amount ${amount} ${displayCurrency} (original: ${originalValue} ${leadCurrency})`);
        } else {
          amount = originalValue;
          if (needsConversion) {
            console.warn(`[DISPLAY] Lead ${row.id}: Conversion needed but converted amount not available! Using original ${originalValue} ${leadCurrency}`);
          } else {
            console.log(`[DISPLAY] Lead ${row.id}: Same currency, using original ${originalValue} ${displayCurrency}`);
          }
        }
        
        // Calculate exchange rate for display if conversion was done
        const exchangeRate = needsConversion && convertedAmounts[row.id] !== undefined && Number(row.value) > 0
          ? convertedAmounts[row.id] / Number(row.value)
          : 1;
        
        // Always display in the company's currency setting (displayCurrency)
        return (
          <div className="font-semibold">
            {formatCurrency(amount, displayCurrency)}
            {needsConversion && convertedAmounts[row.id] !== undefined && (
              <div className="text-xs text-muted-foreground mt-0.5">
                Original: {formatCurrency(Number(row.value), leadCurrency)}
                {exchangeRate !== 1 && (
                  <span className="ml-1">(Rate: {exchangeRate.toFixed(4)})</span>
                )}
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: 'latestFollowup',
      header: 'Latest Follow-up',
      render: (row: Lead) => {
        const latest = latestFollowups[row.id];
        if (!latest) return <span className="text-muted-foreground text-sm">-</span>;
        
        const getStatusColor = (status: string) => {
          switch (status?.toLowerCase()) {
            case 'completed':
              return 'bg-green-100 text-green-800 border-green-200';
            case 'scheduled':
              return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'in-progress':
              return 'bg-indigo-100 text-indigo-800 border-indigo-200';
            case 'waiting-response':
              return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'on-hold':
              return 'bg-orange-100 text-orange-800 border-orange-200';
            case 'missed':
            case 'overdue':
              return 'bg-red-100 text-red-800 border-red-200';
            case 'cancelled':
              return 'bg-gray-100 text-gray-800 border-gray-200';
            default:
              return 'bg-gray-100 text-gray-800 border-gray-200';
          }
        };
        
        const formatStatus = (status: string) => {
          return status
            .split('-')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
        };
        
        return (
          <div className="space-y-1">
            {/* <Badge className={`${getStatusColor(latest.status)} font-medium`}>
              {formatStatus(latest.status)}
            </Badge> */}
            <div className="text-xs text-muted-foreground">
              {latest.type} • {latest.subject || 'No subject'}
            </div>
            {latest.scheduledAt && (
              <div className="text-xs text-muted-foreground">
                {format(new Date(latest.scheduledAt), 'MMM dd, yyyy')}
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: 'assignedTo',
      header: 'Assigned To',
      render: (row: Lead) => {
        // Handle deleted users - if assignedToId exists but assignedTo is null, user was deleted
        if (row.assignedToId && !row.assignedTo) {
          return (
            <div className="flex items-center gap-2">
              <Avatar className="h-6 w-6">
                <AvatarFallback className="text-xs bg-gray-100 text-gray-500">
                  ?
                </AvatarFallback>
              </Avatar>
              <span className="text-sm text-muted-foreground italic">Deleted User</span>
            </div>
          );
        }
        
        return row.assignedTo ? (
          <div className="flex items-center gap-2">
            <Avatar className="h-6 w-6">
              <AvatarFallback className="text-xs bg-primary/10 text-primary">
                {row.assignedTo.firstName[0]}{row.assignedTo.lastName[0]}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm">{row.assignedTo.firstName} {row.assignedTo.lastName}</span>
          </div>
        ) : (
          <span className="text-muted-foreground text-sm">Unassigned</span>
        );
      },
    },
    {
      key: 'createdAt',
      header: 'Created',
      render: (row: Lead) => format(new Date(row.createdAt), 'MMM dd, yyyy'),
    },
  ];

  return (
    <PermissionGuard requiredPermissions={['crm:leads:view', 'crm:leads:read']}>
      <MainLayout>
        <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <TrendingUp className="h-6 w-6 text-primary" />
                </div>
                Leads
              </h1>
              <div className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="text-xs text-muted-foreground">
                  {isConnected ? 'Live' : 'Offline'}
                </span>
              </div>
            </div>
            <p className="text-muted-foreground mt-1">Manage your sales leads and pipeline</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Label htmlFor="display-currency" className="text-sm text-muted-foreground">
                Display Currency:
              </Label>
              <div className="px-3 py-2 border rounded-md bg-muted/50 text-sm font-medium min-w-[140px]" key={`currency-${currencyUpdateKey}`}>
                {displayCurrency}
              </div>
              <span className="text-xs text-muted-foreground">
                (Set in <a href="/settings" className="text-primary hover:underline">Settings</a>)
              </span>
              {converting && (
                <span className="text-xs text-muted-foreground">Converting...</span>
              )}
            </div>
            <Button onClick={handleCreate} size="lg">
              <Plus className="mr-2 h-4 w-4" />
              Add Lead
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="overflow-hidden">
              <div className="text-xl sm:text-2xl font-bold wrap-break-word min-w-0 leading-tight">
                {total}
              </div>
              <p className="text-xs text-muted-foreground mt-1">All leads</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Value</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="overflow-hidden">
              <div className="text-xl sm:text-2xl font-bold wrap-break-word min-w-0 leading-tight">
                {(() => {
                  // Calculate total in display currency using converted amounts
                  const total = leads.reduce((sum, lead) => {
                    if (!lead.value) return sum;
                    const leadCurrency = lead.currency || defaultCurrency;
                    const needsConversion = leadCurrency !== displayCurrency;
                    
                    // Use converted amount if conversion was needed and available (uses exchange rate)
                    if (needsConversion && convertedAmounts[lead.id] !== undefined) {
                      const convertedValue = convertedAmounts[lead.id];
                      console.log(`[TOTAL] Lead ${lead.id}: ${Number(lead.value)} ${leadCurrency} -> ${convertedValue} ${displayCurrency}`);
                      return sum + convertedValue;
                    }
                    // Otherwise use original value (either same currency or conversion pending)
                    const originalValue = Number(lead.value);
                    console.log(`[TOTAL] Lead ${lead.id}: Using original ${originalValue} ${leadCurrency} (same currency or no conversion)`);
                    return sum + originalValue;
                  }, 0);
                  console.log(`[TOTAL] Final total: ${total} ${displayCurrency}`);
                  return formatCurrency(total, displayCurrency);
                })()}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Combined value in {displayCurrency} (converted using exchange rates)
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Qualified Leads</CardTitle>
              <UserIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="overflow-hidden">
              <div className="text-xl sm:text-2xl font-bold wrap-break-word min-w-0 leading-tight">
                {leads.filter(l => l.status === 'qualified').length}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Qualified status</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Assigned Leads</CardTitle>
              <UserPlus className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="overflow-hidden">
              <div className="text-xl sm:text-2xl font-bold wrap-break-word min-w-0 leading-tight">
                {leads.filter(l => l.assignedTo).length}
              </div>
              <p className="text-xs text-muted-foreground mt-1">With assignee</p>
            </CardContent>
          </Card>
        </div>

        <DataTable
          data={leads}
          columns={columns}
          loading={loading}
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
          onSearch={setSearch}
          searchPlaceholder="Search leads..."
          pagination={{
            page,
            limit: 10,
            total,
            totalPages: Math.ceil(total / 10),
            onPageChange: setPage,
          }}
          customActions={(row: Lead) => (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleFollowupClick(row)}
                className="gap-2"
                title="Lead Follow-up"
              >
                <MessageSquare className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleAssignClick(row)}
                className="gap-2"
                title="Assign Lead"
              >
                <UserPlus className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDelegateClick(row)}
                className="gap-2"
                title="Delegate Lead"
              >
                <Share2 className="h-4 w-4" />
              </Button>
            </div>
          )}
        />

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the lead
                {leadToDelete && ` "${leadToDelete.firstName} ${leadToDelete.lastName}"`} and all associated data.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setLeadToDelete(null)}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{selectedLead ? 'Edit Lead' : 'Create New Lead'}</DialogTitle>
              <DialogDescription>
                {selectedLead ? 'Update lead information' : 'Add a new lead to your pipeline'}
              </DialogDescription>
            </DialogHeader>
            <LeadForm 
              lead={selectedLead ? {
                ...selectedLead,
                followups: leadFollowups[selectedLead.id] || []
              } : null} 
              onSuccess={handleDialogClose} 
            />
          </DialogContent>
        </Dialog>

        {/* Assign Lead Dialog */}
        <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5" />
                Assign Lead
              </DialogTitle>
              <DialogDescription>
                {leadToAssign && `Assign "${leadToAssign.firstName} ${leadToAssign.lastName}" to a team member`}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="assign-user">Assign To</Label>
                <Select
                  value={selectedUserId}
                  onValueChange={setSelectedUserId}
                  disabled={loadingUsers}
                >
                  <SelectTrigger id="assign-user" className="w-full">
                    <SelectValue placeholder="Select a team member">
                      {selectedUserId && selectedUserId !== 'unassigned' ? (
                        (() => {
                          const selectedUser = users.find(u => u.id === selectedUserId);
                          if (!selectedUser) return null;
                          return (
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                              <Avatar className="h-5 w-5 shrink-0">
                                <AvatarFallback className="text-xs">
                                  {selectedUser.firstName[0]}{selectedUser.lastName[0]}
                                </AvatarFallback>
                              </Avatar>
                              <span className="truncate font-medium text-sm min-w-0">
                                {selectedUser.firstName} {selectedUser.lastName}
                              </span>
                            </div>
                          );
                        })()
                      ) : null}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unassigned">Unassigned</SelectItem>
                    {loadingUsers ? (
                      <div className="px-2 py-1.5 text-sm text-muted-foreground">
                        Loading users...
                      </div>
                    ) : users.length === 0 ? (
                      <div className="px-2 py-1.5 text-sm text-muted-foreground">
                        No users available for assignment
                      </div>
                    ) : (
                      users.map((user) => (
                        <SelectItem 
                          key={user.id} 
                          value={user.id}
                          className="max-w-full"
                          textValue={`${user.firstName} ${user.lastName}`}
                        >
                          <div className="flex items-center gap-2 min-w-0 w-full">
                            <Avatar className="h-6 w-6 shrink-0">
                              <AvatarFallback className="text-xs">
                                {user.firstName[0]}{user.lastName[0]}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col min-w-0 flex-1 overflow-hidden">
                              <span className="truncate font-medium text-sm">
                                {user.firstName} {user.lastName}
                              </span>
                              {user.email && (
                                <span className="text-xs text-muted-foreground truncate">
                                  {user.email}
                                </span>
                              )}
                              {user.role && (
                                <span className="text-xs text-muted-foreground truncate">
                                  {user.role.name}
                                </span>
                              )}
                            </div>
                          </div>
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                {loadingUsers && (
                  <p className="text-xs text-muted-foreground">Loading team members...</p>
                )}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setAssignDialogOpen(false);
                  setLeadToAssign(null);
                  setSelectedUserId('unassigned');
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleAssignConfirm}>
                Assign Lead
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Delegate Lead Dialog */}
        <Dialog open={delegateDialogOpen} onOpenChange={setDelegateDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Share2 className="h-5 w-5" />
                Delegate Lead
              </DialogTitle>
              <DialogDescription>
                {leadToDelegate && `Select multiple team members to delegate "${leadToDelegate.firstName} ${leadToDelegate.lastName}" to`}
                {leadToDelegate?.assignedToId && !leadToDelegate?.assignedTo && (
                  <span className="block mt-2 text-amber-600">
                    Note: Current assignee has been deleted. Please delegate to active team members.
                  </span>
                )}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Select Team Members</Label>
                {loadingUsers ? (
                  <p className="text-sm text-muted-foreground py-4">Loading users...</p>
                ) : users.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4">No users available for delegation</p>
                ) : (
                  <MultiSelect
                    options={userOptions}
                    selected={selectedUserNames}
                    onChange={(selectedNames) => {
                      // Convert selected names back to user IDs
                      const selectedIds = selectedNames
                        .map((name) => userNameToIdMap[name])
                        .filter((id): id is string => id !== undefined);
                      setDelegatedUserIds(selectedIds);
                    }}
                    placeholder="Search and select team members..."
                  />
                )}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setDelegateDialogOpen(false);
                  setLeadToDelegate(null);
                  setDelegatedUserIds([]);
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleDelegateConfirm} disabled={delegatedUserIds.length === 0}>
                Delegate Lead ({delegatedUserIds.length})
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Lead Follow-up Dialog */}
        <Dialog open={followupDialogOpen} onOpenChange={setFollowupDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {leadForFollowup && `Follow-ups - ${leadForFollowup.firstName} ${leadForFollowup.lastName}`}
              </DialogTitle>
              <DialogDescription>
                Manage follow-ups for this lead
              </DialogDescription>
            </DialogHeader>
            {leadForFollowup && (
              <LeadFollowupList
                leadId={leadForFollowup.id}
                followups={leadFollowups[leadForFollowup.id] || []}
                onUpdate={handleFollowupUpdate}
                isCompleted={latestFollowups[leadForFollowup.id]?.status === 'completed'}
              />
            )}
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
    </PermissionGuard>
  );
}

