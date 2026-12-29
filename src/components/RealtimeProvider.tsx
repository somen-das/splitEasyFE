'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { io, type Socket } from 'socket.io-client';
import { useAuth } from '@/components/AuthContext';
import { useToast } from '@/components/Toast';
import { api, getErrorMessage } from '@/lib/api';
import type { AppNotification, GroupInvite, GroupUpdatedEvent } from '@/types';

function resolveSocketUrl(): string {
  const explicit = (process.env.NEXT_PUBLIC_SOCKET_URL || '').trim();
  if (explicit) return explicit.replace(/\/+$/, '');
  const apiUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').trim();
  return apiUrl.replace(/\/api\/?$/i, '').replace(/\/+$/, '');
}

type GroupUpdateListener = (event: GroupUpdatedEvent) => void;
type InviteUpdateListener = () => void;

interface RealtimeContextValue {
  connected: boolean;
  notifications: AppNotification[];
  unreadCount: number;
  loadingNotifications: boolean;
  pendingInvites: GroupInvite[];
  refreshNotifications: () => Promise<void>;
  refreshPendingInvites: () => Promise<void>;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  respondToInvite: (
    inviteId: string,
    action: 'accept' | 'decline'
  ) => Promise<{ ok: boolean; groupId?: string; groupTitle?: string }>;
  joinGroupRoom: (groupId: string) => void;
  leaveGroupRoom: (groupId: string) => void;
  subscribeGroupUpdates: (listener: GroupUpdateListener) => () => void;
  subscribeInviteUpdates: (listener: InviteUpdateListener) => () => void;
}

const RealtimeContext = createContext<RealtimeContextValue | null>(null);

export function RealtimeProvider({ children }: { children: React.ReactNode }) {
  const { user, token } = useAuth();
  const { showToast } = useToast();

  const socketRef = useRef<Socket | null>(null);
  const listenersRef = useRef<Set<GroupUpdateListener>>(new Set());
  const inviteListenersRef = useRef<Set<InviteUpdateListener>>(new Set());
  const activeGroupsRef = useRef<Set<string>>(new Set());

  const [connected, setConnected] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [pendingInvites, setPendingInvites] = useState<GroupInvite[]>([]);

  const refreshNotifications = useCallback(async () => {
    if (!token) return;
    setLoadingNotifications(true);
    try {
      const { data } = await api.get<{
        notifications: AppNotification[];
        unreadCount: number;
      }>('/notifications');
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch {
      // Ignore transient fetch failures; Socket.io reconnects cleanly
    } finally {
      setLoadingNotifications(false);
    }
  }, [token]);

  const refreshPendingInvites = useCallback(async () => {
    if (!token) return;
    try {
      const { data } = await api.get<{ invites: GroupInvite[] }>('/invites/pending');
      setPendingInvites(data.invites || []);
    } catch {
      // Ignore transient fetch failures
    }
  }, [token]);

  useEffect(() => {
    if (!user || !token) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      setConnected(false);
      setNotifications([]);
      setUnreadCount(0);
      setPendingInvites([]);
      return;
    }

    refreshNotifications();
    refreshPendingInvites();

    const socket = io(resolveSocketUrl(), {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 1500,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      activeGroupsRef.current.forEach((groupId) => {
        socket.emit('group:join', groupId);
      });
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    socket.on('group:updated', (event: GroupUpdatedEvent) => {
      listenersRef.current.forEach((listener) => {
        try {
          listener(event);
        } catch {
          // Keep other listeners running
        }
      });
    });

    socket.on('invite:updated', () => {
      refreshPendingInvites();
      inviteListenersRef.current.forEach((listener) => {
        try {
          listener();
        } catch {
          // Keep other listeners running
        }
      });
    });

    socket.on('notification:new', (notif: AppNotification) => {
      setNotifications((prev) => {
        if (prev.some((n) => n._id === notif._id)) return prev;
        return [notif, ...prev].slice(0, 30);
      });
      setUnreadCount((prev) => prev + 1);
      if (notif.type === 'GROUP_INVITE') {
        refreshPendingInvites();
      }

      if (typeof window !== 'undefined' && !window.location.pathname.startsWith(notif.url)) {
        showToast(notif.body, 'info');
      }
    });

    return () => {
      socket.disconnect();
      if (socketRef.current === socket) {
        socketRef.current = null;
      }
      setConnected(false);
    };
  }, [user, token, refreshNotifications, refreshPendingInvites, showToast]);

  const markRead = useCallback(
    async (id: string) => {
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
      try {
        const { data } = await api.patch<{ unreadCount: number }>(`/notifications/${id}/read`);
        setUnreadCount(data.unreadCount);
      } catch {
        refreshNotifications();
      }
    },
    [refreshNotifications]
  );

  const markAllRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    try {
      await api.post('/notifications/read-all');
    } catch {
      refreshNotifications();
    }
  }, [refreshNotifications]);

  const respondToInvite = useCallback(
    async (
      inviteId: string,
      action: 'accept' | 'decline'
    ): Promise<{ ok: boolean; groupId?: string; groupTitle?: string }> => {
      try {
        const { data } = await api.post<{
          message: string;
          groupId?: string;
          groupTitle?: string;
        }>(`/invites/${inviteId}/${action}`);

        setPendingInvites((prev) => prev.filter((i) => i._id !== inviteId));
        setNotifications((prev) =>
          prev.map((n) => (n.inviteId === inviteId ? { ...n, isRead: true } : n))
        );
        refreshNotifications();
        showToast(
          action === 'accept' ? data.message || 'Joined group!' : 'Invite declined',
          action === 'accept' ? 'success' : 'info'
        );
        return { ok: true, groupId: data.groupId, groupTitle: data.groupTitle };
      } catch (err) {
        showToast(getErrorMessage(err, `Could not ${action} invite`), 'error');
        refreshPendingInvites();
        return { ok: false };
      }
    },
    [refreshNotifications, refreshPendingInvites, showToast]
  );

  const joinGroupRoom = useCallback((groupId: string) => {
    if (!groupId) return;
    activeGroupsRef.current.add(groupId);
    if (socketRef.current?.connected) {
      socketRef.current.emit('group:join', groupId);
    }
  }, []);

  const leaveGroupRoom = useCallback((groupId: string) => {
    if (!groupId) return;
    activeGroupsRef.current.delete(groupId);
    if (socketRef.current?.connected) {
      socketRef.current.emit('group:leave', groupId);
    }
  }, []);

  const subscribeGroupUpdates = useCallback((listener: GroupUpdateListener) => {
    listenersRef.current.add(listener);
    return () => {
      listenersRef.current.delete(listener);
    };
  }, []);

  const subscribeInviteUpdates = useCallback((listener: InviteUpdateListener) => {
    inviteListenersRef.current.add(listener);
    return () => {
      inviteListenersRef.current.delete(listener);
    };
  }, []);

  return (
    <RealtimeContext.Provider
      value={{
        connected,
        notifications,
        unreadCount,
        loadingNotifications,
        pendingInvites,
        refreshNotifications,
        refreshPendingInvites,
        markRead,
        markAllRead,
        respondToInvite,
        joinGroupRoom,
        leaveGroupRoom,
        subscribeGroupUpdates,
        subscribeInviteUpdates,
      }}
    >
      {children}
    </RealtimeContext.Provider>
  );
}

export function useRealtime(): RealtimeContextValue {
  const ctx = useContext(RealtimeContext);
  if (!ctx) {
    throw new Error('useRealtime must be used inside RealtimeProvider');
  }
  return ctx;
}
