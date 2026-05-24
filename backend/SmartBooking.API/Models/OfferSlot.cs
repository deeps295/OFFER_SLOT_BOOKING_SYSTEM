using System;
using System.Collections.Generic;

namespace SmartBooking.API.Models
{
    public class OfferSlot
    {
        public Guid Id { get; set; }
        public Guid OfferId { get; set; }
        public DateTime SlotDate { get; set; }
        public string StartTime { get; set; } = string.Empty;
        public string EndTime { get; set; } = string.Empty;
        public int Capacity { get; set; }
        public int BookedCount { get; set; } = 0;
        public string Status { get; set; } = "Available"; // Available, Full, Closed, Expired, Cancelled
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Calculated Property
        public int AvailableCount => Math.Max(0, Capacity - BookedCount);

        // Navigation Properties
        public Offer? Offer { get; set; }
        public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
    }
}
