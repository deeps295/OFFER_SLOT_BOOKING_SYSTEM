import { api } from './api';

export const authService = {
  login: async (email: string, password: string) => {
    const response = await api.post('/api/auth/login', {
      Email: email,
      Password: password,
    });
    return response.data as {
      token: string;
      username: string;
      email: string;
      role: string;
      tokenExpiry: string;
    };
  },
  logout: async () => {
    // Stateless JWT - just clear local state
    return Promise.resolve();
  },
};
