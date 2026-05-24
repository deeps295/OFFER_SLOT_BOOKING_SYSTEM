import { api } from './api';
import { Offer } from '../types';

export interface OfferFilters {
  category?: string;
  businessType?: string;
  status?: string;
  activeOnly?: boolean;
}

export const offerService = {
  getOffers: async (filters?: OfferFilters): Promise<Offer[]> => {
    const response = await api.get('/api/offers', { params: filters });
    return response.data;
  },
  getOfferById: async (id: string): Promise<Offer> => {
    const response = await api.get(`/api/offers/${id}`);
    return response.data;
  },
  createOffer: async (data: Omit<Offer, 'id' | 'slots' | 'createdAt' | 'updatedAt'>): Promise<Offer> => {
    const response = await api.post('/api/offers', {
      Title: data.title,
      Description: data.description,
      Category: data.category,
      OriginalPrice: data.originalPrice,
      OfferPrice: data.offerPrice,
      StartDate: data.startDate,
      EndDate: data.endDate,
      StartTime: data.startTime,
      EndTime: data.endTime,
      Capacity: data.capacity,
      MaxBookingPerCustomer: data.maxBookingPerCustomer,
      TermsAndConditions: data.termsAndConditions,
      Status: data.status
    });
    return response.data;
  },
  updateOffer: async (id: string, data: Omit<Offer, 'id' | 'slots' | 'createdAt' | 'updatedAt'>): Promise<Offer> => {
    const response = await api.put(`/api/offers/${id}`, {
      Title: data.title,
      Description: data.description,
      Category: data.category,
      OriginalPrice: data.originalPrice,
      OfferPrice: data.offerPrice,
      StartDate: data.startDate,
      EndDate: data.endDate,
      StartTime: data.startTime,
      EndTime: data.endTime,
      Capacity: data.capacity,
      MaxBookingPerCustomer: data.maxBookingPerCustomer,
      TermsAndConditions: data.termsAndConditions,
      Status: data.status
    });
    return response.data;
  },
  deleteOffer: async (id: string): Promise<void> => {
    await api.delete(`/api/offers/${id}`);
  },
  duplicateOffer: async (id: string): Promise<Offer> => {
    const response = await api.post(`/api/offers/${id}/duplicate`);
    return response.data;
  },
  updateStatus: async (id: string, status: string): Promise<Offer> => {
    const response = await api.put(`/api/offers/${id}/status`, status, {
      headers: { 'Content-Type': 'application/json' }
    });
    return response.data;
  }
};
