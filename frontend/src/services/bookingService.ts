import { api, mockDb } from './api';
import { Booking } from '../types';

export const bookingService = {
  getBookings: async (filters?: { status?: string; search?: string }): Promise<Booking[]> => {
    const response = await api.get('/api/bookings', { params: filters });
    return response.data;
  },
  getBookingById: async (id: string): Promise<Booking> => {
    const response = await api.get(`/api/bookings/${id}`);
    return response.data;
  },
  getBookingByReference: async (reference: string): Promise<Booking> => {
    const response = await api.get(`/api/bookings/ref/${reference}`);
    return response.data;
  },
  createBooking: async (data: { SelectedSlotId: string; CustomerName: string; PhoneNumber: string; Email?: string; NumberOfPeople: number; SpecialNote?: string }): Promise<Booking> => {
    const response = await api.post('/api/bookings', data);
    return response.data;
  },
  updateBookingStatus: async (id: string, status: string): Promise<Booking> => {
    const response = await api.put(`/api/bookings/${id}/status`, { Status: status });
    return response.data;
  },
  exportBookingsCsv: async (): Promise<void> => {
    // If running in Mock Mode (axios base url is local, but server is down), Axios fails and interceptor handles it, or we check directly:
    // const isMock = !localStorage.getItem('backend_detected'); 
    
    try {
      const response = await api.get('/api/bookings/export', { responseType: 'blob' });
      // Real API Download
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bookings_export_${new Date().toISOString().replace(/[:.]/g, '')}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      // Fallback for Mock Mode
      const bookings = mockDb.getBookings();
      let csv = "Booking Reference,Customer Name,Phone,Email,Offer Title,Slot Date,Slot Time,People,Special Note,Status,Created At\n";
      bookings.forEach(b => {
        csv += `"${b.bookingReference}","${b.customerName}","${b.phoneNumber}","${b.email}","${b.offerTitle}","${b.slotDate}","${b.slotTimeRange}",${b.numberOfPeople},"${b.specialNote}","${b.status}","${b.createdAt}"\n`;
      });
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mock_bookings_export_${new Date().toISOString().replace(/[:.]/g, '')}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  }
};
