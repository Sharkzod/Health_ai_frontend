export const storage = {
  getToken: (): string | null => {
    try {
      if (typeof window !== 'undefined') {
        return localStorage.getItem('auth_token');
      }
      return null;
    } catch (error) {
      console.error('Error getting token from storage:', error);
      return null;
    }
  },

  setToken: (token: string): void => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('auth_token', token);
      }
    } catch (error) {
      console.error('Error setting token in storage:', error);
    }
  },

  clearToken: (): void => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_data');
      }
    } catch (error) {
      console.error('Error clearing token from storage:', error);
    }
  },

  getUser: (): any => {
    try {
      if (typeof window !== 'undefined') {
        const user = localStorage.getItem('user_data');
        return user ? JSON.parse(user) : null;
      }
      return null;
    } catch (error) {
      console.error('Error getting user from storage:', error);
      return null;
    }
  },

  setUser: (user: any): void => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('user_data', JSON.stringify(user));
      }
    } catch (error) {
      console.error('Error setting user in storage:', error);
    }
  },

  clearUser: (): void => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('user_data');
      }
    } catch (error) {
      console.error('Error clearing user from storage:', error);
    }
  }
};