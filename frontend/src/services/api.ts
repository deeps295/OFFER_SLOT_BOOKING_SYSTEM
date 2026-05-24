import axios from 'axios';
import { useAuthStore } from '../store/authStore';

const API_BASE_URL = (import.meta as any).env.VITE_API_BASE_URL || 'http://localhost:5242';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach JWT Token
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// ========================================================
// CLIENT-SIDE LOCALSTORAGE MOCK ENGINE
// ========================================================

const getStorage = <T>(key: string, defaultValue: T): T => {
  const val = localStorage.getItem(key);
  if (!val) {
    localStorage.setItem(key, JSON.stringify(defaultValue));
    return defaultValue;
  }
  try {
    return JSON.parse(val) as T;
  } catch {
    return defaultValue;
  }
};

const setStorage = <T>(key: string, data: T) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// Initial Seed Data
const defaultBusiness = {
  id: "b1d8f36c-829d-47fb-ba9a-e274092bdf14",
  name: "Pulse Fitness Arena",
  businessType: "Gym",
  ownerName: "John Doe",
  phoneNumber: "+91 98765 43210",
  email: "info@pulsefitness.com",
  address: "102, Active Health Boulevard, Near Central Park",
  city: "Mumbai",
  logoUrl: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=150&auto=format&fit=crop&q=60",
  openingTime: "06:00",
  closingTime: "22:00"
};

const defaultOffers = [
  {
    id: "f84d9203-efea-44a2-9210-91823901bdaf",
    businessId: "b1d8f36c-829d-47fb-ba9a-e274092bdf14",
    businessName: "Pulse Fitness Arena",
    title: "Elite 7-Day Gym Access Pass",
    description: "Get complete access to our cardio zone, strength machines, steam room, and general trainer consultation for one full week at an unbeatable introductory rate.",
    category: "Gym",
    originalPrice: 999,
    offerPrice: 199,
    discountPercentage: 80.08,
    startDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 2 days ago
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days later
    startTime: "06:00",
    endTime: "22:00",
    capacity: 15,
    maxBookingPerCustomer: 1,
    termsAndConditions: "1. Valid for first-time visitors only. 2. Proper gym shoes and attire required. 3. Cannot be combined with other offers.",
    status: "Active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "a758d928-1029-4dbe-8aef-12349502bade",
    businessId: "b1d8f36c-829d-47fb-ba9a-e274092bdf14",
    businessName: "Pulse Fitness Arena",
    title: "Premium Hair Spa & Haircut Combo",
    description: "Rejuvenate your hair with our L'Oreal deep hair spa treatment followed by a professional style cut by our senior stylist.",
    category: "Salon",
    originalPrice: 1800,
    offerPrice: 699,
    discountPercentage: 61.16,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    startTime: "10:00",
    endTime: "20:00",
    capacity: 8,
    maxBookingPerCustomer: 2,
    termsAndConditions: "1. Pre-booking mandatory. 2. Applicable on all hair lengths.",
    status: "Active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "c983d910-4820-410a-adef-829302830fbf",
    businessId: "b1d8f36c-829d-47fb-ba9a-e274092bdf14",
    businessName: "Pulse Fitness Arena",
    title: "Late Night Football Turf Slot",
    description: "Book our state-of-the-art FIFA certified 5-a-side artificial football turf for high intensity matches. Includes floodlight charges.",
    category: "Turf",
    originalPrice: 2000,
    offerPrice: 1200,
    discountPercentage: 40.00,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    startTime: "21:00",
    endTime: "23:00",
    capacity: 1, // Only 1 booking per slot (entire turf)
    maxBookingPerCustomer: 1,
    termsAndConditions: "1. Non-marking shoes are strictly required. 2. Maximum 12 players allowed on turf.",
    status: "Active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

const defaultSlots = [
  // Gym
  { id: "s1", offerId: "f84d9203-efea-44a2-9210-91823901bdaf", slotDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], startTime: "07:00", endTime: "09:00", capacity: 15, bookedCount: 3, status: "Available", createdAt: new Date().toISOString() },
  { id: "s2", offerId: "f84d9203-efea-44a2-9210-91823901bdaf", slotDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], startTime: "18:00", endTime: "20:00", capacity: 15, bookedCount: 15, status: "Full", createdAt: new Date().toISOString() },
  { id: "s3", offerId: "f84d9203-efea-44a2-9210-91823901bdaf", slotDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], startTime: "07:00", endTime: "09:00", capacity: 15, bookedCount: 0, status: "Available", createdAt: new Date().toISOString() },
  // Salon
  { id: "s4", offerId: "a758d928-1029-4dbe-8aef-12349502bade", slotDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], startTime: "11:00", endTime: "12:30", capacity: 8, bookedCount: 2, status: "Available", createdAt: new Date().toISOString() },
  { id: "s5", offerId: "a758d928-1029-4dbe-8aef-12349502bade", slotDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], startTime: "15:00", endTime: "16:30", capacity: 8, bookedCount: 1, status: "Available", createdAt: new Date().toISOString() },
  // Turf
  { id: "s6", offerId: "c983d910-4820-410a-adef-829302830fbf", slotDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], startTime: "21:00", endTime: "22:00", capacity: 1, bookedCount: 1, status: "Full", createdAt: new Date().toISOString() },
  { id: "s7", offerId: "c983d910-4820-410a-adef-829302830fbf", slotDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], startTime: "22:00", endTime: "23:00", capacity: 1, bookedCount: 0, status: "Available", createdAt: new Date().toISOString() }
];

const defaultBookings = [
  { id: "b1", bookingReference: "BK-193850", selectedSlotId: "s1", slotTimeRange: "07:00 - 09:00", slotDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], offerId: "f84d9203-efea-44a2-9210-91823901bdaf", offerTitle: "Elite 7-Day Gym Access Pass", offerPrice: 199, customerName: "Aarav Sharma", phoneNumber: "+91 99999 88888", email: "aarav@gmail.com", numberOfPeople: 1, specialNote: "First time at this gym, looking forward to it.", status: "Confirmed", createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString() },
  { id: "b2", bookingReference: "BK-482012", selectedSlotId: "s1", slotTimeRange: "07:00 - 09:00", slotDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], offerId: "f84d9203-efea-44a2-9210-91823901bdaf", offerTitle: "Elite 7-Day Gym Access Pass", offerPrice: 199, customerName: "Priya Patel", phoneNumber: "+91 98888 77777", email: "priya@yahoo.com", numberOfPeople: 2, specialNote: "Coming with a friend.", status: "Confirmed", createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString() },
  { id: "b3", bookingReference: "BK-739103", selectedSlotId: "s4", slotTimeRange: "11:00 - 12:30", slotDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], offerId: "a758d928-1029-4dbe-8aef-12349502bade", offerTitle: "Premium Hair Spa & Haircut Combo", offerPrice: 699, customerName: "Rohan Mehta", phoneNumber: "+91 97777 66666", email: "rohan@outlook.com", numberOfPeople: 1, specialNote: "", status: "Completed", createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() },
  { id: "b4", bookingReference: "BK-829104", selectedSlotId: "s6", slotTimeRange: "21:00 - 22:00", slotDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], offerId: "c983d910-4820-410a-adef-829302830fbf", offerTitle: "Late Night Football Turf Slot", offerPrice: 1200, customerName: "Kabir Singh", phoneNumber: "+91 96666 55555", email: "kabir@gmail.com", numberOfPeople: 1, specialNote: "Turf booking for 5v5 game.", status: "Confirmed", createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() }
];

export const mockDb = {
  getBusiness: () => getStorage('mock_business', defaultBusiness),
  saveBusiness: (data: typeof defaultBusiness) => setStorage('mock_business', data),

  getOffers: () => getStorage('mock_offers', defaultOffers),
  saveOffers: (data: typeof defaultOffers) => setStorage('mock_offers', data),

  getSlots: () => getStorage('mock_slots', defaultSlots),
  saveSlots: (data: typeof defaultSlots) => setStorage('mock_slots', data),

  getBookings: () => getStorage('mock_bookings', defaultBookings),
  saveBookings: (data: typeof defaultBookings) => setStorage('mock_bookings', data)
};

// Response Interceptor: Catch connection failure and execute locally
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // If it's a network error (server is down), execute the client-side mock logic!
    if (error.message === 'Network Error' || !error.response) {
      console.warn('[SmartBooking Mock Engine] .NET Backend not detected. Emulating endpoint in Mock Mode:', error.config.method?.toUpperCase(), error.config.url);
      
      const method = error.config.method?.toLowerCase();
      const url = error.config.url || '';
      const data = error.config.data ? JSON.parse(error.config.data) : null;
      
      // Match Endpoints
      try {
        const responseData = await routeMock(method, url, data);
        return {
          data: responseData,
          status: 200,
          statusText: 'OK',
          headers: {},
          config: error.config,
        };
      } catch (mockError: any) {
        return Promise.reject({
          response: {
            data: { message: mockError.message || 'Mock processing error' },
            status: mockError.status || 400,
            statusText: 'Bad Request',
            headers: {},
            config: error.config,
          }
        });
      }
    }
    
    return Promise.reject(error);
  }
);

// Router for emulating Backend routes
const routeMock = async (method: string | undefined, url: string, data: any): Promise<any> => {
  const cleanUrl = url.replace(/^\//, ''); // strip leading slash
  
  // 1. Auth Endpoint
  if (cleanUrl === 'api/auth/login' && method === 'post') {
    if (data.Email === 'admin@smartbooking.com' && data.Password === 'admin123') {
      return {
        token: 'mock-jwt-token-xyz',
        username: 'John Doe',
        email: 'admin@smartbooking.com',
        role: 'Admin',
        tokenExpiry: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      };
    } else {
      const err = new Error('Invalid email or password.') as any;
      err.status = 401;
      throw err;
    }
  }

  // 2. Business Profile Endpoints
  if (cleanUrl.startsWith('api/business')) {
    if (method === 'get') {
      return mockDb.getBusiness();
    }
    if (method === 'put') {
      const current = mockDb.getBusiness();
      const updated = { ...current, ...data };
      mockDb.saveBusiness(updated);
      return updated;
    }
  }

  // 3. Offer Endpoints
  if (cleanUrl.startsWith('api/offers')) {
    const idParam = cleanUrl.split('/')[2];
    
    if (method === 'get') {
      const offers = mockDb.getOffers();
      const slots = mockDb.getSlots();
      
      // If retrieving single offer
      if (idParam && idParam !== 'slots') {
        const offer = offers.find(o => o.id === idParam);
        if (!offer) {
          const err = new Error('Offer not found') as any;
          err.status = 404;
          throw err;
        }
        const offerSlots = slots.filter(s => s.offerId === offer.id);
        return { ...offer, slots: offerSlots };
      }
      
      // If retrieving list (with filters)
      const urlObj = new URL(url, 'http://localhost');
      const category = urlObj.searchParams.get('category');
      const activeOnly = urlObj.searchParams.get('activeOnly') === 'true';
      const status = urlObj.searchParams.get('status');
      
      let result = [...offers];
      if (activeOnly) {
        result = result.filter(o => o.status === 'Active' && new Date(o.endDate) >= new Date());
      } else if (status) {
        result = result.filter(o => o.status === status);
      }
      if (category) {
        result = result.filter(o => o.category.toLowerCase() === category.toLowerCase());
      }
      
      // Map slots to offers
      return result.map(o => ({
        ...o,
        slots: slots.filter(s => s.offerId === o.id)
      }));
    }

    if (method === 'post') {
      // Create Offer
      if (data.OfferPrice >= data.OriginalPrice) {
        throw new Error('Offer price must be less than original price.');
      }
      
      const newOffer = {
        id: Math.random().toString(36).substring(2, 9) + '-' + Date.now(),
        businessId: mockDb.getBusiness().id,
        businessName: mockDb.getBusiness().name,
        title: data.Title,
        description: data.Description,
        category: data.Category,
        originalPrice: Number(data.OriginalPrice),
        offerPrice: Number(data.OfferPrice),
        discountPercentage: Math.round(((data.OriginalPrice - data.OfferPrice) / data.OriginalPrice) * 100 * 100) / 100,
        startDate: data.StartDate,
        endDate: data.EndDate,
        startTime: data.StartTime || "09:00",
        endTime: data.EndTime || "18:00",
        capacity: Number(data.Capacity),
        maxBookingPerCustomer: Number(data.MaxBookingPerCustomer || 1),
        termsAndConditions: data.TermsAndConditions || "",
        status: data.Status || "Draft",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        slots: []
      };

      const offers = mockDb.getOffers();
      offers.push(newOffer);
      mockDb.saveOffers(offers);

      // Auto-generate a default slot for tomorrow
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const defaultSlot = {
        id: 'slot-' + Math.random().toString(36).substring(2, 9),
        offerId: newOffer.id,
        slotDate: tomorrow.toISOString().split('T')[0],
        startTime: newOffer.startTime,
        endTime: newOffer.endTime,
        capacity: newOffer.capacity,
        bookedCount: 0,
        status: "Available" as const,
        createdAt: new Date().toISOString()
      };
      
      const slots = mockDb.getSlots();
      slots.push(defaultSlot);
      mockDb.saveSlots(slots);

      return { ...newOffer, slots: [defaultSlot] };
    }

    if (method === 'put') {
      const offers = mockDb.getOffers();
      const index = offers.findIndex(o => o.id === idParam);
      if (index === -1) {
        const err = new Error('Offer not found') as any;
        err.status = 404;
        throw err;
      }
      
      const statusParam = cleanUrl.split('/')[3];
      if (statusParam === 'status') {
        offers[index].status = data; // plain string
      } else {
        if (data.OfferPrice >= data.OriginalPrice) {
          throw new Error('Offer price must be less than original price.');
        }
        offers[index] = {
          ...offers[index],
          title: data.Title,
          description: data.Description,
          category: data.Category,
          originalPrice: Number(data.OriginalPrice),
          offerPrice: Number(data.OfferPrice),
          discountPercentage: Math.round(((data.OriginalPrice - data.OfferPrice) / data.OriginalPrice) * 100 * 100) / 100,
          startDate: data.StartDate,
          endDate: data.EndDate,
          startTime: data.StartTime,
          endTime: data.EndTime,
          capacity: Number(data.Capacity),
          maxBookingPerCustomer: Number(data.MaxBookingPerCustomer),
          termsAndConditions: data.TermsAndConditions,
          status: data.Status,
          updatedAt: new Date().toISOString()
        };

        // Update slots capacities
        const slots = mockDb.getSlots();
        slots.forEach((s) => {
          if (s.offerId === idParam) {
            s.capacity = Number(data.Capacity);
            s.status = s.bookedCount >= s.capacity ? "Full" : "Available";
          }
        });
        mockDb.saveSlots(slots);
      }

      mockDb.saveOffers(offers);
      return offers[index];
    }

    if (method === 'delete') {
      const offers = mockDb.getOffers().filter(o => o.id !== idParam);
      mockDb.saveOffers(offers);
      return { success: true };
    }

    // Duplicate Offer
    if (idParam && cleanUrl.endsWith('/duplicate') && method === 'post') {
      const offers = mockDb.getOffers();
      const source = offers.find(o => o.id === idParam);
      if (!source) {
        const err = new Error('Offer not found') as any;
        err.status = 404;
        throw err;
      }

      const newId = Math.random().toString(36).substring(2, 9) + '-' + Date.now();
      const duplicatedOffer = {
        ...source,
        id: newId,
        title: `${source.title} (Copy)`,
        status: "Draft" as const,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      offers.push(duplicatedOffer);
      mockDb.saveOffers(offers);

      // Duplicate slots
      const slots = mockDb.getSlots();
      const newSlots = slots.filter(s => s.offerId === idParam).map(s => ({
        ...s,
        id: 'slot-' + Math.random().toString(36).substring(2, 9),
        offerId: newId,
        bookedCount: 0,
        status: "Available" as const
      }));
      slots.push(...newSlots);
      mockDb.saveSlots(slots);

      return { ...duplicatedOffer, slots: newSlots };
    }
  }

  // 4. Slots Endpoints
  if (cleanUrl.startsWith('api/slots') || cleanUrl.includes('/slots')) {
    const slots = mockDb.getSlots();
    const offers = mockDb.getOffers();
    
    // Get Slots by Offer
    if (cleanUrl.startsWith('api/offers/') && cleanUrl.endsWith('/slots') && method === 'get') {
      const offerId = cleanUrl.split('/')[2];
      const result = slots.filter(s => s.offerId === offerId);
      return result.map(s => ({
        ...s,
        offerTitle: offers.find(o => o.id === s.offerId)?.title || ''
      }));
    }

    if (cleanUrl === 'api/slots' && method === 'get') {
      return slots.map(s => ({
        ...s,
        offerTitle: offers.find(o => o.id === s.offerId)?.title || ''
      }));
    }

    if (cleanUrl === 'api/slots' && method === 'post') {
      const newSlot = {
        id: 'slot-' + Math.random().toString(36).substring(2, 9),
        offerId: data.OfferId,
        slotDate: data.SlotDate,
        startTime: data.StartTime,
        endTime: data.EndTime,
        capacity: Number(data.Capacity),
        bookedCount: 0,
        status: "Available" as const,
        createdAt: new Date().toISOString()
      };
      slots.push(newSlot);
      mockDb.saveSlots(slots);
      return { ...newSlot, offerTitle: offers.find(o => o.id === newSlot.offerId)?.title || '' };
    }

    const idParam = cleanUrl.split('/')[2];
    if (idParam) {
      const index = slots.findIndex(s => s.id === idParam);
      if (index === -1) {
        const err = new Error('Slot not found') as any;
        err.status = 404;
        throw err;
      }

      if (method === 'put') {
        slots[index] = {
          ...slots[index],
          slotDate: data.SlotDate,
          startTime: data.StartTime,
          endTime: data.EndTime,
          capacity: Number(data.Capacity),
          status: data.Status || (slots[index].bookedCount >= data.Capacity ? "Full" : "Available")
        };
        mockDb.saveSlots(slots);
        return slots[index];
      }

      if (method === 'delete') {
        const filtered = slots.filter(s => s.id !== idParam);
        mockDb.saveSlots(filtered);
        return { success: true };
      }
    }
  }

  // 5. Booking Endpoints
  if (cleanUrl.startsWith('api/bookings')) {
    const bookings = mockDb.getBookings();
    const slots = mockDb.getSlots();
    const offers = mockDb.getOffers();

    if (method === 'get') {
      const idParam = cleanUrl.split('/')[2];
      
      // Get single booking by ID
      if (idParam && idParam !== 'export' && idParam !== 'ref') {
        const b = bookings.find(x => x.id === idParam);
        if (!b) {
          const err = new Error('Booking not found') as any;
          err.status = 404;
          throw err;
        }
        return b;
      }
      
      // Get booking by reference
      if (idParam === 'ref') {
        const refCode = cleanUrl.split('/')[3];
        const b = bookings.find(x => x.bookingReference.toLowerCase() === refCode.toLowerCase());
        if (!b) {
          const err = new Error('Booking not found') as any;
          err.status = 404;
          throw err;
        }
        return b;
      }

      // List Bookings (with search & status filters)
      const urlObj = new URL(url, 'http://localhost');
      const search = urlObj.searchParams.get('search');
      const status = urlObj.searchParams.get('status');
      
      let result = [...bookings];
      if (status) {
        result = result.filter(b => b.status === status);
      }
      if (search) {
        const ls = search.toLowerCase();
        result = result.filter(b => 
          b.customerName.toLowerCase().includes(ls) ||
          b.bookingReference.toLowerCase().includes(ls) ||
          b.phoneNumber.includes(ls) ||
          b.email.toLowerCase().includes(ls)
        );
      }
      return result;
    }

    if (method === 'post') {
      const slotIndex = slots.findIndex(s => s.id === data.SelectedSlotId);
      if (slotIndex === -1) throw new Error('Selected slot not found.');
      const slot = slots[slotIndex];

      const offer = offers.find(o => o.id === slot.offerId);
      if (!offer) throw new Error('Associated offer not found.');

      // Validations
      if (slot.status !== 'Available') throw new Error('This slot is currently full or closed.');
      if (offer.status !== 'Active') throw new Error('The offer is not active.');
      if (slot.capacity - slot.bookedCount < data.NumberOfPeople) {
        throw new Error(`Insufficient capacity. Only ${slot.capacity - slot.bookedCount} seats left.`);
      }

      // Max booking limit validation
      const existingCount = bookings
        .filter(b => b.offerId === offer.id && b.status !== 'Cancelled' && (b.phoneNumber === data.PhoneNumber || (data.Email && b.email === data.Email)))
        .reduce((sum, b) => sum + b.numberOfPeople, 0);

      if (existingCount + data.NumberOfPeople > offer.maxBookingPerCustomer) {
        throw new Error(`Booking limit reached. Maximum limit is ${offer.maxBookingPerCustomer} seats per customer.`);
      }

      // Generate Reference
      const refCode = `BK-${Math.floor(100000 + Math.random() * 900000)}`;

      const newBooking = {
        id: 'booking-' + Math.random().toString(36).substring(2, 9),
        bookingReference: refCode,
        selectedSlotId: slot.id,
        slotTimeRange: `${slot.startTime} - ${slot.endTime}`,
        slotDate: slot.slotDate,
        offerId: offer.id,
        offerTitle: offer.title,
        offerPrice: offer.offerPrice,
        customerName: data.CustomerName,
        phoneNumber: data.PhoneNumber,
        email: data.Email || '',
        numberOfPeople: Number(data.NumberOfPeople),
        specialNote: data.SpecialNote || '',
        status: 'Confirmed' as const,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Update slot capacity count
      slots[slotIndex].bookedCount += Number(data.NumberOfPeople);
      if (slots[slotIndex].bookedCount >= slots[slotIndex].capacity) {
        slots[slotIndex].status = 'Full';
      }

      bookings.push(newBooking);
      mockDb.saveBookings(bookings);
      mockDb.saveSlots(slots);

      return newBooking;
    }

    if (method === 'put') {
      const bookingId = cleanUrl.split('/')[2];
      const statusParam = cleanUrl.split('/')[3];
      
      if (statusParam === 'status') {
        const index = bookings.findIndex(b => b.id === bookingId);
        if (index === -1) {
          const err = new Error('Booking not found') as any;
          err.status = 404;
          throw err;
        }

        const b = bookings[index];
        const newStatus = data.Status;
        const oldStatus = b.status;
        
        if (newStatus === 'Cancelled' && oldStatus !== 'Cancelled') {
          const sIndex = slots.findIndex(s => s.id === b.selectedSlotId);
          if (sIndex !== -1) {
            slots[sIndex].bookedCount = Math.max(0, slots[sIndex].bookedCount - b.numberOfPeople);
            slots[sIndex].status = 'Available';
          }
        } else if (oldStatus === 'Cancelled' && newStatus !== 'Cancelled') {
          // Re-instating slot space
          const sIndex = slots.findIndex(s => s.id === b.selectedSlotId);
          if (sIndex !== -1) {
            if (slots[sIndex].capacity - slots[sIndex].bookedCount < b.numberOfPeople) {
              throw new Error('Cannot reinstate booking. The selected slot is now fully booked.');
            }
            slots[sIndex].bookedCount += b.numberOfPeople;
            if (slots[sIndex].bookedCount >= slots[sIndex].capacity) {
              slots[sIndex].status = 'Full';
            }
          }
        }

        bookings[index].status = newStatus;
        bookings[index].updatedAt = new Date().toISOString();
        
        mockDb.saveBookings(bookings);
        mockDb.saveSlots(slots);
        
        return bookings[index];
      }
    }
  }

  // 6. Dashboard Endpoint
  if (cleanUrl === 'api/dashboard/summary' && method === 'get') {
    const offers = mockDb.getOffers();
    const slots = mockDb.getSlots();
    const bookings = mockDb.getBookings();
    
    const todayStr = new Date().toISOString().split('T')[0];

    const activeOffersCount = offers.filter(o => o.status === 'Active' && o.endDate >= todayStr).length;
    const totalBookingsCount = bookings.length;
    const todayBookingsCount = bookings.filter(b => b.createdAt.split('T')[0] === todayStr).length;

    // Filter slots for active offers
    const activeOfferIds = offers.filter(o => o.status === 'Active').map(o => o.id);
    const activeSlots = slots.filter(s => activeOfferIds.includes(s.offerId));
    
    const totalCapacity = activeSlots.reduce((sum, s) => sum + s.capacity, 0);
    const bookedSeats = activeSlots.reduce((sum, s) => sum + s.bookedCount, 0);
    const availableSeats = Math.max(0, totalCapacity - bookedSeats);
    const conversionRate = totalCapacity > 0 ? Math.round((bookedSeats / totalCapacity) * 100 * 100) / 100 : 0.0;

    // Trends: Last 7 Days
    const bookingTrends = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString('en-US', { day: '2-digit', month: 'short' });
      const count = bookings.filter(b => b.createdAt.split('T')[0] === dateStr).length;
      bookingTrends.push({ date: label, bookingsCount: count });
    }

    // Status breakdown
    const statusCounts = bookings.reduce((acc: any, b) => {
      acc[b.status] = (acc[b.status] || 0) + 1;
      return acc;
    }, {});
    const statusBreakdowns = Object.keys(statusCounts).map(k => ({
      status: k,
      count: statusCounts[k]
    }));

    // Recent Bookings (top 5)
    const recentBookings = [...bookings]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);

    return {
      totalOffers: offers.length,
      activeOffers: activeOffersCount,
      totalBookings: totalBookingsCount,
      todayBookings: todayBookingsCount,
      totalCapacity,
      bookedSeats,
      availableSeats,
      conversionRate,
      bookingTrends,
      statusBreakdowns,
      recentBookings
    };
  }

  throw new Error(`Endpoint mock not implemented: ${method} ${url}`);
};
