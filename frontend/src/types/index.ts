export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

export interface Business {
  id: string;
  name: string;
  businessType: 'Restaurant' | 'Gym' | 'Salon' | 'Clinic' | 'Coaching' | 'Turf' | 'Other';
  ownerName: string;
  phoneNumber: string;
  email: string;
  address: string;
  city: string;
  logoUrl: string;
  openingTime: string;
  closingTime: string;
}

export interface OfferSlot {
  id: string;
  offerId: string;
  offerTitle?: string;
  slotDate: string;
  startTime: string;
  endTime: string;
  capacity: number;
  bookedCount: number;
  availableCount: number;
  status: 'Available' | 'Full' | 'Closed' | 'Expired' | 'Cancelled';
  createdAt: string;
}

export interface Offer {
  id: string;
  businessId: string;
  businessName?: string;
  title: string;
  description: string;
  category: string;
  originalPrice: number;
  offerPrice: number;
  discountPercentage: number;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  capacity: number;
  maxBookingPerCustomer: number;
  termsAndConditions: string;
  status: 'Draft' | 'Active' | 'Paused' | 'Expired' | 'Cancelled';
  slots: OfferSlot[];
  createdAt: string;
  updatedAt: string;
}

export interface Booking {
  id: string;
  bookingReference: string;
  selectedSlotId: string;
  slotTimeRange: string;
  slotDate: string;
  offerId: string;
  offerTitle: string;
  offerPrice: number;
  customerName: string;
  phoneNumber: string;
  email: string;
  numberOfPeople: number;
  specialNote: string;
  status: 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed' | 'No Show';
  createdAt: string;
  updatedAt: string;
}

export interface BookingTrend {
  date: string;
  bookingsCount: number;
}

export interface StatusBreakdown {
  status: string;
  count: number;
}

export interface DashboardSummary {
  totalOffers: number;
  activeOffers: number;
  totalBookings: number;
  todayBookings: number;
  totalCapacity: number;
  bookedSeats: number;
  availableSeats: number;
  conversionRate: number;
  bookingTrends: BookingTrend[];
  statusBreakdowns: StatusBreakdown[];
  recentBookings: Booking[];
}
