import { api } from './api';
import { OfferSlot } from '../types';

export const slotService = {
  getSlots: async (): Promise<OfferSlot[]> => {
    const response = await api.get('/api/slots');
    return response.data;
  },
  getSlotsByOfferId: async (offerId: string): Promise<OfferSlot[]> => {
    const response = await api.get(`/api/offers/${offerId}/slots`);
    return response.data;
  },
  createSlot: async (data: { OfferId: string; SlotDate: string; StartTime: string; EndTime: string; Capacity: number }): Promise<OfferSlot> => {
    const response = await api.post('/api/slots', data);
    return response.data;
  },
  updateSlot: async (id: string, data: { SlotDate: string; StartTime: string; EndTime: string; Capacity: number; Status: string }): Promise<OfferSlot> => {
    const response = await api.put(`/api/slots/${id}`, data);
    return response.data;
  },
  deleteSlot: async (id: string): Promise<void> => {
    await api.delete(`/api/slots/${id}`);
  }
};
