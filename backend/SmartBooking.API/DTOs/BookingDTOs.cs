using System;

namespace SmartBooking.API.DTOs
{
    public class BookingDto
    {
        public Guid Id { get; set; }
        public string BookingReference { get; set; } = string.Empty;
        public Guid SelectedSlotId { get; set; }
        public string SlotTimeRange { get; set; } = string.Empty;
        public DateTime SlotDate { get; set; }
        public Guid OfferId { get; set; }
        public string OfferTitle { get; set; } = string.Empty;
        public decimal OfferPrice { get; set; }
        public string CustomerName { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public int NumberOfPeople { get; set; }
        public string SpecialNote { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }

    public class CreateBookingDto
    {
        public Guid SelectedSlotId { get; set; }
        public string CustomerName { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public int NumberOfPeople { get; set; } = 1;
        public string SpecialNote { get; set; } = string.Empty;
    }

    public class UpdateBookingStatusDto
    {
        public string Status { get; set; } = string.Empty; // Pending, Confirmed, Cancelled, Completed, No Show
    }
}
