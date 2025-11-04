import { useState, useEffect, useCallback } from 'react';
import { ChatSession } from '@/app/types/chat';
import { authApiClient } from '@/app/services/api';

interface UseSessionsReturn {
  sessions: ChatSession[];
  isLoading: boolean;
  error: string | null;
  loadSessions: () => Promise<void>;
  deleteSession: (sessionId: string) => Promise<void>;
  updateSessionTitle: (sessionId: string, title: string) => Promise<void>;
  refreshSessions: () => Promise<void>;
}

export const useSessions = (): UseSessionsReturn => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSessions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await authApiClient.sessions.list();
      
      if (response.status === 'success') {
        const formattedSessions: ChatSession[] = response.sessions.map((session: any) => ({
          id: session._id || session.id, // Use either _id or id
          _id: session._id || session.id, // Include both for compatibility
          title: session.title,
          messages: session.messages?.map((msg: any, index: number) => ({
            id: `${session._id || session.id}-${index}`,
            role: msg.role,
            content: msg.content,
            timestamp: new Date(msg.timestamp),
          })) || [],
          isActive: session.isActive,
          createdAt: session.createdAt,
          updatedAt: session.updatedAt,
          lastActivity: session.lastActivity,
        }));

        setSessions(formattedSessions);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load sessions');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshSessions = useCallback(async () => {
    await loadSessions();
  }, [loadSessions]);

  const deleteSession = useCallback(async (sessionId: string) => {
    try {
      await authApiClient.sessions.delete(sessionId);
      setSessions(prev => prev.filter(session => session.id !== sessionId)); // Use id instead of _id
    } catch (err: any) {
      setError(err.message || 'Failed to delete session');
      throw err;
    }
  }, []);

  const updateSessionTitle = useCallback(async (sessionId: string, title: string) => {
    try {
      const response = await authApiClient.sessions.updateTitle(sessionId, title);
      
      if (response.status === 'success') {
        setSessions(prev => 
          prev.map(session => 
            session.id === sessionId // Use id instead of _id
              ? { ...session, title: response.data.session.title }
              : session
          )
        );
      }
    } catch (err: any) {
      setError(err.message || 'Failed to update session title');
      throw err;
    }
  }, []);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  return {
    sessions,
    isLoading,
    error,
    loadSessions,
    deleteSession,
    updateSessionTitle,
    refreshSessions,
  };
};