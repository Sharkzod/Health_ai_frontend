import { useState, useCallback, useEffect } from 'react';
import { ChatMessage } from '@/app/types/chat';
import { botApiClient } from '@/app/services/botApi';

interface UseChatReturn {
  messages: ChatMessage[];
  isTyping: boolean;
  error: string | null;
  sendMessage: (message: string) => Promise<void>;
  clearError: () => void;
  resetChat: () => void;
}

const CHAT_STORAGE_KEY = 'health-chatbot-session';

const useChat = (): UseChatReturn => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load messages from localStorage on component mount
  useEffect(() => {
    const loadSession = () => {
      try {
        const savedSession = localStorage.getItem(CHAT_STORAGE_KEY);
        if (savedSession) {
          const session = JSON.parse(savedSession);
          const messagesWithDates = session.messages.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp)
          }));
          setMessages(messagesWithDates);
        }
      } catch (error) {
        console.error('Failed to load chat session:', error);
      }
    };

    loadSession();
  }, []);

  // Save messages to localStorage whenever messages change
  useEffect(() => {
    const saveSession = () => {
      try {
        const session = {
          id: 'local-session',
          title: messages.length > 0 ? 'Health Chat' : 'New Chat',
          messages: messages,
          lastActivity: new Date(),
          createdAt: new Date()
        };
        localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(session));
      } catch (error) {
        console.error('Failed to save chat session:', error);
      }
    };

    saveSession();
  }, [messages]);

  const sendMessage = useCallback(async (message: string) => {
    if (!message.trim()) return;

    setIsTyping(true);
    setError(null);

    // Optimistically add user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: message,
      timestamp: new Date(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);

    try {
      const response = await botApiClient.sendMessage({
        message,
        session_id: 'local-storage-session'
      });

      const botMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.response,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (err: any) {
      setError(err.message || 'Failed to send message');
      // Remove optimistic message on error
      setMessages(prev => prev.filter(msg => msg.id !== userMessage.id));
    } finally {
      setIsTyping(false);
    }
  }, [messages]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const resetChat = useCallback(() => {
    setMessages([]);
    setError(null);
    try {
      localStorage.removeItem(CHAT_STORAGE_KEY);
    } catch (error) {
      console.error('Failed to clear chat session:', error);
    }
  }, []);

  return {
    messages,
    isTyping,
    error,
    sendMessage,
    clearError,
    resetChat,
  };
};

export { useChat };