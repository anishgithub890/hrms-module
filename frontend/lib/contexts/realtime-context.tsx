'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { getSocket, disconnectSocket, reconnectSocket } from '../utils/socket';
import { useAuthStore } from '../store/auth-store';
import { WebhookEvent } from '../types';
import toast from 'react-hot-toast';
import { cookieUtils } from '../utils/cookies';

interface RealtimeContextType {
  isConnected: boolean;
  subscribe: (event: string, callback: (data: any) => void) => () => void;
  unsubscribe: (event: string, callback: (data: any) => void) => void;
}

const RealtimeContext = createContext<RealtimeContextType | undefined>(undefined);

export function RealtimeProvider({ children }: { children: React.ReactNode }) {
  const [isConnected, setIsConnected] = useState(false);
  const { isAuthenticated, user } = useAuthStore();
  const subscriptionsRef = useRef<Map<string, Set<(data: any) => void>>>(new Map());
  const socketRef = useRef<any>(null);

  // Initialize socket connection
  useEffect(() => {
    if (!isAuthenticated || !user) {
      if (socketRef.current) {
        disconnectSocket();
        socketRef.current = null;
        setIsConnected(false);
      }
      return;
    }

    // Get or initialize socket
    let socket = getSocket();
    if (!socket) {
      console.error('Failed to initialize socket');
      return;
    }
    
    // If socket exists but is disconnected, try to reconnect
    if (!socket.connected) {
      console.log('Socket exists but not connected, attempting to connect...');
      socket.connect();
    }
    
    socketRef.current = socket;

    const handleConnect = () => {
      setIsConnected(true);
      console.log('✅ Real-time connection established');
    };

    const handleDisconnect = (reason: string) => {
      setIsConnected(false);
      console.log('❌ Real-time connection lost:', reason);
    };

    const handleConnectError = (error: Error) => {
      console.error('❌ Real-time connection error:', error.message);
      setIsConnected(false);
    };

    const handleEntityUpdate = (event: WebhookEvent) => {
      console.log('📨 Received webhook event:', event.type, event.entity, event.entityId);
      
      // Get current user's company ID for filtering
      const currentCompanyId = user?.companyId || user?.company?.id;
      
      // Filter notification events by company
      // Note: We allow events through and let subscribers (like notification banner) do final filtering
      // This is because events are already filtered by Socket.io rooms, but we add extra safety
      if (event.type.startsWith('notification.')) {
        const notificationData = event.data;
        const isGlobalNotification = notificationData?.isGlobal === true || event.companyId === 'all';
        const isForThisCompany = 
          isGlobalNotification || // Global notification
          !currentCompanyId || // No company ID (shouldn't happen, but allow through)
          event.companyId === currentCompanyId || // Company-specific notification (emitted to company room)
          (notificationData?.targetCompanyId && notificationData.targetCompanyId === currentCompanyId); // Company-specific by targetCompanyId
        
        // Only filter out if we're certain it's not for this company
        if (!isForThisCompany && currentCompanyId && event.companyId && event.companyId !== 'all') {
          console.log(`🚫 Filtered out notification event for different company: ${event.companyId} (current: ${currentCompanyId}, targetCompanyId: ${notificationData?.targetCompanyId})`);
          return; // Don't process notifications for other companies
        }
        // Otherwise, let it through - subscribers will do final filtering
      }
      
      // Emit to all subscribers of this event type
      const subscribers = subscriptionsRef.current.get(event.type);
      if (subscribers) {
        console.log(`📤 Notifying ${subscribers.size} subscribers for ${event.type}`);
        subscribers.forEach((callback) => {
          try {
            callback(event);
          } catch (error) {
            console.error('Error in webhook callback:', error);
          }
        });
      } else {
        console.warn(`⚠️ No subscribers found for event type: ${event.type}`);
      }

      // Also emit to generic entity:update subscribers
      const genericSubscribers = subscriptionsRef.current.get('entity:update');
      if (genericSubscribers) {
        genericSubscribers.forEach((callback) => {
          try {
            callback(event);
          } catch (error) {
            console.error('Error in generic webhook callback:', error);
          }
        });
      }
    };

    // Handle session revocation events separately (user-specific)
    const handleSessionRevoked = (event: WebhookEvent) => {
      // Get current session ID from token
      const token = cookieUtils.getToken();
      let currentSessionId: string | null = null;
      
      if (token) {
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          currentSessionId = payload.sessionId || null;
        } catch {
          // Ignore parsing errors
        }
      }

      // If this session was revoked, log out immediately
      if (event.entityId === currentSessionId || event.type === 'session.revoked_all') {
        console.log('🚫 Session revoked, logging out...');
        toast.error('Your session has been revoked. You have been logged out.');
        
        // Disconnect socket before logout
        disconnectSocket();
        
        // Log out user
        const { logout } = useAuthStore.getState();
        logout();
        
        // Redirect to login after a short delay
        setTimeout(() => {
          window.location.href = '/login';
        }, 1000);
      }
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnectError);
    socket.on('entity:update', handleEntityUpdate);
    socket.on('session.revoked', handleSessionRevoked);
    socket.on('session.revoked_all', handleSessionRevoked);

    // Subscribe to all webhook event types
    const eventTypes: string[] = [
      // Payroll events
      'payroll.created',
      'payroll.updated',
      'payroll.deleted',
      'payroll.processed',
      'payroll.paid',
      'payroll.scheduled',
      'payroll.payment_scheduled',
      // Employee events
      'employee.created',
      'employee.updated',
      'employee.deleted',
      'employee.linked',
      'employee.unlinked',
      // Leave request events
      'leave_request.created',
      'leave_request.updated',
      'leave_request.approved',
      'leave_request.rejected',
      // Attendance events
      'attendance.created',
      'attendance.updated',
      'attendance.deleted',
      // CRM Lead events
      'lead.created',
      'lead.updated',
      'lead.deleted',
      'lead.converted',
      'lead_followup.created',
      'lead_followup.updated',
      'lead_followup.deleted',
      // CRM Contact events
      'contact.created',
      'contact.updated',
      'contact.deleted',
      // CRM Deal events
      'deal.created',
      'deal.updated',
      'deal.deleted',
      'deal.won',
      'deal.lost',
      // CRM Account events
      'account.created',
      'account.updated',
      'account.deleted',
      // CRM Activity events
      'activity.created',
      'activity.updated',
      'activity.completed',
      // Notification events
      'notification.created',
      'notification.updated',
      'notification.deleted',
      // User events
      'user.created',
      'user.updated',
      'user.deleted',
      // Role events
      'role.created',
      'role.updated',
      'role.deleted',
      // Kanban events
      'kanban_board.created',
      'kanban_board.updated',
      'kanban_board.deleted',
      'kanban_card.created',
      'kanban_card.updated',
      'kanban_card.deleted',
      'kanban_card.moved',
      // Session events
      'session.created',
      'session.revoked',
      'session.revoked_all',
    ];

    eventTypes.forEach((eventType) => {
      socket.on(eventType, handleEntityUpdate);
      console.log(`📡 Subscribed to event: ${eventType}`);
    });

    setIsConnected(socket.connected);
    
    if (socket.connected) {
      console.log('✅ Socket already connected on mount');
    } else {
      console.log('⏳ Socket connecting...');
    }

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleConnectError);
      socket.off('entity:update', handleEntityUpdate);
      socket.off('session.revoked', handleSessionRevoked);
      socket.off('session.revoked_all', handleSessionRevoked);
      eventTypes.forEach((eventType) => {
        socket.off(eventType, handleEntityUpdate);
      });
    };
  }, [isAuthenticated, user]);

  const subscribe = useCallback((event: string, callback: (data: any) => void) => {
    if (!subscriptionsRef.current.has(event)) {
      subscriptionsRef.current.set(event, new Set());
    }
    subscriptionsRef.current.get(event)!.add(callback);

    // Return unsubscribe function
    return () => {
      const subscribers = subscriptionsRef.current.get(event);
      if (subscribers) {
        subscribers.delete(callback);
        if (subscribers.size === 0) {
          subscriptionsRef.current.delete(event);
        }
      }
    };
  }, []);

  const unsubscribe = useCallback((event: string, callback: (data: any) => void) => {
    const subscribers = subscriptionsRef.current.get(event);
    if (subscribers) {
      subscribers.delete(callback);
      if (subscribers.size === 0) {
        subscriptionsRef.current.delete(event);
      }
    }
  }, []);

  return (
    <RealtimeContext.Provider value={{ isConnected, subscribe, unsubscribe }}>
      {children}
    </RealtimeContext.Provider>
  );
}

export function useRealtime() {
  const context = useContext(RealtimeContext);
  if (context === undefined) {
    throw new Error('useRealtime must be used within a RealtimeProvider');
  }
  return context;
}

