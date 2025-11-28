'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { getSocket, disconnectSocket, reconnectSocket } from '../utils/socket';
import { useAuthStore } from '../store/auth-store';
import { WebhookEvent } from '../types';
import toast from 'react-hot-toast';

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

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnectError);
    socket.on('entity:update', handleEntityUpdate);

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

