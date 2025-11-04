const AUTH_API_URL = process.env.NEXT_PUBLIC_AUTH_API_URL || 'http://localhost:4000';

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

const handleResponse = async (response: Response): Promise<any> => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: 'Network error' }));
    throw new ApiError(response.status, errorData.message || 'Something went wrong');
  }
  return response.json();
};

const getHeaders = (): HeadersInit => {
  return {
    'Content-Type': 'application/json',
  };
};

const fetchAuthAPI = async (url: string, options: RequestInit = {}) => {
  const response = await fetch(`${AUTH_API_URL}${url}`, {
    headers: getHeaders(),
    ...options,
  });
  return handleResponse(response);
};

export const authApiClient = {
  // ===== SESSION ENDPOINTS =====
  sessions: {
    list: () => fetchAuthAPI('/sessions', { method: 'GET' }),
    
    get: (sessionId: string) => fetchAuthAPI(`/chat/sessions/${sessionId}`, { method: 'GET' }),
    
    delete: (sessionId: string) => 
      fetchAuthAPI('/chat/reset', {
        method: 'POST',
        body: JSON.stringify({ sessionId }),
      }),
    
    updateTitle: (sessionId: string, title: string) => 
      fetchAuthAPI(`/sessions/${sessionId}/title`, {
        method: 'PATCH',
        body: JSON.stringify({ title }),
      }),

    // NEW: Save messages to session
    saveMessages: (sessionId: string, messages: any[]) => 
      fetchAuthAPI(`/chat/sessions/${sessionId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ messages }),
      }),
  },

  // ===== HEALTH CHECK =====
  health: {
    check: () => fetchAuthAPI('/health', { method: 'GET' }),
  },
};