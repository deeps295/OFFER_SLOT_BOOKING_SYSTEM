using System;
using System.Collections.Generic;

namespace SmartBooking.API.Models
{
    public class Business
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string BusinessType { get; set; } = string.Empty; // Restaurant, Gym, Salon, Clinic, Coaching, Turf, Other
        public string OwnerName { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public string LogoUrl { get; set; } = string.Empty;
        public string OpeningTime { get; set; } = "09:00";
        public string ClosingTime { get; set; } = "22:00";
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        // Navigation Properties
        public ICollection<Offer> Offers { get; set; } = new List<Offer>();
    }
}
