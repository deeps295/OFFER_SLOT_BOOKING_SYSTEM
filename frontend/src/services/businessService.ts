import { api } from './api';
import { Business } from '../types';

export const businessService = {
  getProfile: async (): Promise<Business> => {
    const response = await api.get('/api/business');
    return response.data;
  },
  updateProfile: async (data: Partial<Business> | Record<string, any>): Promise<Business> => {
    const response = await api.put('/api/business', data);
    return response.data;
  },
};
