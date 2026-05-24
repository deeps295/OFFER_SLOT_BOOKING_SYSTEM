using System;
using System.Collections.Generic;

namespace SmartBooking.API.Models
{
    public class Offer
    {
        public Guid Id { get; set; }
        public Guid BusinessId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public decimal OriginalPrice { get; set; }
        public decimal OfferPrice { get; set; }
        public decimal DiscountPercentage { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public string StartTime { get; set; } = "00:00";
        public string EndTime { get; set; } = "00:00";
        public int Capacity { get; set; }
        public int MaxBookingPerCustomer { get; set; } = 1;
        public string TermsAndConditions { get; set; } = string.Empty;
        public string Status { get; set; } = "Draft"; // Draft, Active, Paused, Expired, Cancelled
        public bool IsDeleted { get; set; } = false;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        // Navigation Properties
        public Business? Business { get; set; }
        public ICollection<OfferSlot> Slots { get; set; } = new List<OfferSlot>();
        public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
    }
}
