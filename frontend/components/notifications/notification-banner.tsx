'use client';

import { useState, useEffect } from 'react';
import { X, AlertCircle, Info, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { notificationApi, Notification } from '@/lib/api/notification';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { useRealtime } from '@/lib/contexts/realtime-context';
import { useCallback } from 'react';
import { useAuth } from '@/hooks/use-auth';

const TYPE_ICONS = {
  info: Info,
  warning: AlertTriangle,
  error: XCircle,
  maintenance: AlertCircle,
  success: CheckCircle,
};

const TYPE_COLORS = {
  info: 'border-blue-200 bg-blue-50',
  warning: 'border-yellow-200 bg-yellow-50',
  error: 'border-red-200 bg-red-50',
  maintenance: 'border-orange-200 bg-orange-50',
  success: 'border-green-200 bg-green-50',
};

const TYPE_TEXT_COLORS = {
  info: 'text-blue-800',
  warning: 'text-yellow-800',
  error: 'text-red-800',
  maintenance: 'text-orange-800',
  success: 'text-green-800',
};

export function NotificationBanner() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const { subscribe, isConnected } = useRealtime();
  const { user } = useAuth();
  
  // Get current user's company ID
  const currentCompanyId = user?.companyId || user?.company?.id;

  const fetchNotifications = useCallback(async () => {
    try {
      const response = await notificationApi.getActiveNotifications();
      const fetchedNotifications = response.data || [];
      
      // Filter notifications by date validity (in case backend doesn't filter properly)
      const now = new Date();
      const validNotifications = fetchedNotifications.filter((n: Notification) => {
        // Check start date
        if (n.startDate && new Date(n.startDate) > now) {
          return false;
        }
        // Check end date
        if (n.endDate && new Date(n.endDate) < now) {
          return false;
        }
        return true;
      });
      
      setNotifications(validNotifications);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    // Refresh notifications every 5 minutes
    const interval = setInterval(fetchNotifications, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  // Subscribe to real-time notification updates
  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeCreated = subscribe('notification.created', (event) => {
      console.log('📨 Notification created event received:', event);
      
      // Add new notification if it's active and matches current user's company
      if (event.data && event.data.isActive) {
        // Check if notification is for this company (global or company-specific)
        const isForThisCompany = 
          event.data.isGlobal === true || 
          (event.data.targetCompanyId && event.data.targetCompanyId === currentCompanyId) ||
          (event.companyId === 'all') ||
          (event.companyId === currentCompanyId);
        
        // Also check date validity
        const now = new Date();
        const isValidDate = 
          (!event.data.startDate || new Date(event.data.startDate) <= now) &&
          (!event.data.endDate || new Date(event.data.endDate) >= now);
        
        if (isForThisCompany && isValidDate) {
          console.log('✅ Adding notification to banner:', event.data.title);
          setNotifications((prev) => {
            // Check if notification already exists
            if (prev.find((n) => n.id === event.entityId)) {
              return prev;
            }
            return [event.data, ...prev];
          });
        } else {
          console.log('🚫 Notification filtered out:', {
            isForThisCompany,
            isValidDate,
            isGlobal: event.data.isGlobal,
            targetCompanyId: event.data.targetCompanyId,
            currentCompanyId,
            eventCompanyId: event.companyId
          });
        }
      }
      // Always refresh to get all active notifications (backend will filter correctly)
      fetchNotifications();
    });

    const unsubscribeUpdated = subscribe('notification.updated', (event) => {
      console.log('📨 Notification updated event received:', event);
      
      if (!event.data) return;
      
      // Check if notification is for this company (global or company-specific)
      const isForThisCompany = 
        event.data.isGlobal === true || 
        (event.data.targetCompanyId && event.data.targetCompanyId === currentCompanyId) ||
        (event.companyId === 'all') ||
        (event.companyId === currentCompanyId);
      
      // Check date validity
      const now = new Date();
      const isValidDate = 
        (!event.data.startDate || new Date(event.data.startDate) <= now) &&
        (!event.data.endDate || new Date(event.data.endDate) >= now);
      
      if (isForThisCompany && event.data.isActive && isValidDate) {
        // Update notification in the list
        setNotifications((prev) =>
          prev.map((n) => (n.id === event.entityId ? event.data : n))
        );
      } else {
        // If notification is no longer active or not for this company, remove it
        setNotifications((prev) => prev.filter((n) => n.id !== event.entityId));
      }
      // Always refresh to get all active notifications (backend will filter correctly)
      fetchNotifications();
    });

    const unsubscribeDeleted = subscribe('notification.deleted', (event) => {
      // Remove notification from the list
      setNotifications((prev) => prev.filter((n) => n.id !== event.entityId));
    });

    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
    };
  }, [isConnected, subscribe, fetchNotifications, currentCompanyId]);

  const handleDismiss = (id: string) => {
    setDismissedIds((prev) => [...prev, id]);
    // Store in localStorage to persist across page reloads
    const dismissed = JSON.parse(localStorage.getItem('dismissedNotifications') || '[]');
    dismissed.push(id);
    localStorage.setItem('dismissedNotifications', JSON.stringify(dismissed));
  };

  useEffect(() => {
    // Load dismissed notifications from localStorage
    const dismissed = JSON.parse(localStorage.getItem('dismissedNotifications') || '[]');
    setDismissedIds(dismissed);
  }, []);

  const visibleNotifications = notifications.filter(
    (n) => !dismissedIds.includes(n.id)
  );

  if (visibleNotifications.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2 mb-4">
      {visibleNotifications.map((notification) => {
        const Icon = TYPE_ICONS[notification.type] || Info;
        return (
          <Card
            key={notification.id}
            className={`${TYPE_COLORS[notification.type] || TYPE_COLORS.info} border`}
          >
            <div className="p-4">
              <div className="flex items-start gap-3">
                <Icon
                  className={`h-5 w-5 mt-0.5 ${
                    TYPE_TEXT_COLORS[notification.type] || TYPE_TEXT_COLORS.info
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <h4
                        className={`font-semibold mb-1 ${
                          TYPE_TEXT_COLORS[notification.type] || TYPE_TEXT_COLORS.info
                        }`}
                      >
                        {notification.title}
                      </h4>
                      <p
                        className={`text-sm ${
                          TYPE_TEXT_COLORS[notification.type] || TYPE_TEXT_COLORS.info
                        }`}
                      >
                        {notification.message}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="outline" className="text-xs">
                          {notification.category.replace('_', ' ')}
                        </Badge>
                        {notification.priority === 'urgent' && (
                          <Badge variant="destructive" className="text-xs">
                            Urgent
                          </Badge>
                        )}
                        {notification.endDate && (
                          <span className="text-xs opacity-75">
                            Until {format(new Date(notification.endDate), 'MMM dd, yyyy')}
                          </span>
                        )}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDismiss(notification.id)}
                      className="h-6 w-6 p-0"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

