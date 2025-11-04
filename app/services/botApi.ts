const BOT_API_URL = process.env.NEXT_PUBLIC_BOT_API_URL || 'https://health-ai-7at3.onrender.com';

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

const fetchBotAPI = async (url: string, options: RequestInit = {}) => {
  const response = await fetch(`${BOT_API_URL}${url}`, {
    headers: getHeaders(),
    ...options,
  });
  return handleResponse(response);
};

export const botApiClient = {
  sendMessage: (data: any) => 
    fetchBotAPI('/chat', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  health: {
    check: () => fetchBotAPI('/health', { method: 'GET' }),
  },
};