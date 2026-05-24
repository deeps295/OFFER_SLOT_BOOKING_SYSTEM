using System;

namespace SmartBooking.API.Models
{
    public class Booking
    {
        public Guid Id { get; set; }
        public string BookingReference { get; set; } = string.Empty;
        public Guid SelectedSlotId { get; set; }
        public Guid OfferId { get; set; }
        public string CustomerName { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public int NumberOfPeople { get; set; } = 1;
        public string SpecialNote { get; set; } = string.Empty;
        public string Status { get; set; } = "Confirmed"; // Pending, Confirmed, Cancelled, Completed, No Show
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        // Navigation Properties
        public OfferSlot? Slot { get; set; }
        public Offer? Offer { get; set; }
    }
}
