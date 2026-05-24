using System;
using System.Collections.Generic;

namespace SmartBooking.API.DTOs
{
    public class OfferDto
    {
        public Guid Id { get; set; }
        public Guid BusinessId { get; set; }
        public string BusinessName { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public decimal OriginalPrice { get; set; }
        public decimal OfferPrice { get; set; }
        public decimal DiscountPercentage { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public string StartTime { get; set; } = string.Empty;
        public string EndTime { get; set; } = string.Empty;
        public int Capacity { get; set; }
        public int MaxBookingPerCustomer { get; set; }
        public string TermsAndConditions { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public List<SlotDto> Slots { get; set; } = new();
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }

    public class CreateOfferDto
    {
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public decimal OriginalPrice { get; set; }
        public decimal OfferPrice { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public string StartTime { get; set; } = "09:00";
        public string EndTime { get; set; } = "18:00";
        public int Capacity { get; set; }
        public int MaxBookingPerCustomer { get; set; } = 1;
        public string TermsAndConditions { get; set; } = string.Empty;
        public string Status { get; set; } = "Draft"; // Draft, Active, Paused, Expired, Cancelled
    }

    public class UpdateOfferDto
    {
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public decimal OriginalPrice { get; set; }
        public decimal OfferPrice { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public string StartTime { get; set; } = string.Empty;
        public string EndTime { get; set; } = string.Empty;
        public int Capacity { get; set; }
        public int MaxBookingPerCustomer { get; set; }
        public string TermsAndConditions { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
    }
}
