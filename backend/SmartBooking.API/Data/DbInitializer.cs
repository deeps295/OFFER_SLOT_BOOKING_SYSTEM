using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using SmartBooking.API.Models;

namespace SmartBooking.API.Data
{
    public static class DbInitializer
    {
        public static void Initialize(ApplicationDbContext context)
        {
            context.Database.EnsureCreated();

            // Look for any users.
            if (context.Users.Any())
            {
                return;   // DB has been seeded
            }

            // 1. Seed User
            var adminUser = new User
            {
                Id = Guid.NewGuid(),
                Name = "John Doe",
                Email = "admin@smartbooking.com",
                PasswordHash = HashPassword("admin123"), // SHA256 hashed
                Role = "Admin",
                CreatedAt = DateTime.UtcNow
            };
            context.Users.Add(adminUser);

            // 2. Seed Business
            var business = new Business
            {
                Id = Guid.NewGuid(),
                Name = "Pulse Fitness Arena",
                BusinessType = "Gym",
                OwnerName = "John Doe",
                PhoneNumber = "+91 98765 43210",
                Email = "info@pulsefitness.com",
                Address = "102, Active Health Boulevard, Near Central Park",
                City = "Mumbai",
                LogoUrl = "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=150&auto=format&fit=crop&q=60",
                OpeningTime = "06:00",
                ClosingTime = "22:00",
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };
            context.Businesses.Add(business);
            context.SaveChanges();

            // 3. Seed Offers
            var gymOffer = new Offer
            {
                Id = Guid.NewGuid(),
                BusinessId = business.Id,
                Title = "Elite 7-Day Gym Access Pass",
                Description = "Get complete access to our cardio zone, strength machines, steam room, and general trainer consultation for one full week at an unbeatable introductory rate.",
                Category = "Gym",
                OriginalPrice = 999.00m,
                OfferPrice = 199.00m,
                DiscountPercentage = 80.08m,
                StartDate = DateTime.UtcNow.Date,
                EndDate = DateTime.UtcNow.Date.AddDays(30),
                StartTime = "06:00",
                EndTime = "22:00",
                Capacity = 15,
                MaxBookingPerCustomer = 1,
                TermsAndConditions = "1. Valid for first-time visitors only. 2. Proper gym shoes and attire required. 3. Cannot be combined with other offers.",
                Status = "Active",
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            var salonOffer = new Offer
            {
                Id = Guid.NewGuid(),
                BusinessId = business.Id,
                Title = "Premium Hair Spa & Haircut Combo",
                Description = "Rejuvenate your hair with our L'Oreal deep hair spa treatment followed by a professional style cut by our senior stylist.",
                Category = "Salon",
                OriginalPrice = 1800.00m,
                OfferPrice = 699.00m,
                DiscountPercentage = 61.16m,
                StartDate = DateTime.UtcNow.Date,
                EndDate = DateTime.UtcNow.Date.AddDays(15),
                StartTime = "10:00",
                EndTime = "20:00",
                Capacity = 8,
                MaxBookingPerCustomer = 2,
                TermsAndConditions = "1. Pre-booking mandatory. 2. Applicable on all hair lengths.",
                Status = "Active",
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            var turfOffer = new Offer
            {
                Id = Guid.NewGuid(),
                BusinessId = business.Id,
                Title = "Late Night Football Turf Slot",
                Description = "Book our state-of-the-art FIFA certified 5-a-side artificial football turf for high intensity matches. Includes floodlight charges.",
                Category = "Turf",
                OriginalPrice = 2000.00m,
                OfferPrice = 1200.00m,
                DiscountPercentage = 40.00m,
                StartDate = DateTime.UtcNow.Date,
                EndDate = DateTime.UtcNow.Date.AddDays(7),
                StartTime = "21:00",
                EndTime = "23:00",
                Capacity = 1, // Only 1 booking per slot (entire turf)
                MaxBookingPerCustomer = 1,
                TermsAndConditions = "1. Non-marking shoes are strictly required. 2. Maximum 12 players allowed on turf.",
                Status = "Active",
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            context.Offers.AddRange(gymOffer, salonOffer, turfOffer);
            context.SaveChanges();

            // 4. Seed Slots
            // Gym Slots
            var gymSlots = new List<OfferSlot>
            {
                new OfferSlot { Id = Guid.NewGuid(), OfferId = gymOffer.Id, SlotDate = DateTime.UtcNow.Date.AddDays(1), StartTime = "07:00", EndTime = "09:00", Capacity = 15, BookedCount = 3, Status = "Available" },
                new OfferSlot { Id = Guid.NewGuid(), OfferId = gymOffer.Id, SlotDate = DateTime.UtcNow.Date.AddDays(1), StartTime = "18:00", EndTime = "20:00", Capacity = 15, BookedCount = 15, Status = "Full" },
                new OfferSlot { Id = Guid.NewGuid(), OfferId = gymOffer.Id, SlotDate = DateTime.UtcNow.Date.AddDays(2), StartTime = "07:00", EndTime = "09:00", Capacity = 15, BookedCount = 0, Status = "Available" }
            };

            // Salon Slots
            var salonSlots = new List<OfferSlot>
            {
                new OfferSlot { Id = Guid.NewGuid(), OfferId = salonOffer.Id, SlotDate = DateTime.UtcNow.Date.AddDays(1), StartTime = "11:00", EndTime = "12:30", Capacity = 8, BookedCount = 2, Status = "Available" },
                new OfferSlot { Id = Guid.NewGuid(), OfferId = salonOffer.Id, SlotDate = DateTime.UtcNow.Date.AddDays(1), StartTime = "15:00", EndTime = "16:30", Capacity = 8, BookedCount = 1, Status = "Available" }
            };

            // Turf Slots
            var turfSlots = new List<OfferSlot>
            {
                new OfferSlot { Id = Guid.NewGuid(), OfferId = turfOffer.Id, SlotDate = DateTime.UtcNow.Date.AddDays(1), StartTime = "21:00", EndTime = "22:00", Capacity = 1, BookedCount = 1, Status = "Full" },
                new OfferSlot { Id = Guid.NewGuid(), OfferId = turfOffer.Id, SlotDate = DateTime.UtcNow.Date.AddDays(1), StartTime = "22:00", EndTime = "23:00", Capacity = 1, BookedCount = 0, Status = "Available" }
            };

            context.OfferSlots.AddRange(gymSlots);
            context.OfferSlots.AddRange(salonSlots);
            context.OfferSlots.AddRange(turfSlots);
            context.SaveChanges();

            // 5. Seed Bookings
            var bookings = new List<Booking>
            {
                new Booking
                {
                    Id = Guid.NewGuid(),
                    BookingReference = "BK-193850",
                    SelectedSlotId = gymSlots[0].Id,
                    OfferId = gymOffer.Id,
                    CustomerName = "Aarav Sharma",
                    PhoneNumber = "+91 99999 88888",
                    Email = "aarav@gmail.com",
                    NumberOfPeople = 1,
                    SpecialNote = "First time at this gym, looking forward to it.",
                    Status = "Confirmed",
                    CreatedAt = DateTime.UtcNow.AddHours(-12)
                },
                new Booking
                {
                    Id = Guid.NewGuid(),
                    BookingReference = "BK-482012",
                    SelectedSlotId = gymSlots[0].Id,
                    OfferId = gymOffer.Id,
                    CustomerName = "Priya Patel",
                    PhoneNumber = "+91 98888 77777",
                    Email = "priya@yahoo.com",
                    NumberOfPeople = 2,
                    SpecialNote = "Coming with a friend.",
                    Status = "Confirmed",
                    CreatedAt = DateTime.UtcNow.AddHours(-5)
                },
                new Booking
                {
                    Id = Guid.NewGuid(),
                    BookingReference = "BK-739103",
                    SelectedSlotId = salonSlots[0].Id,
                    OfferId = salonOffer.Id,
                    CustomerName = "Rohan Mehta",
                    PhoneNumber = "+91 97777 66666",
                    Email = "rohan@outlook.com",
                    NumberOfPeople = 1,
                    SpecialNote = "",
                    Status = "Completed",
                    CreatedAt = DateTime.UtcNow.AddDays(-1)
                },
                new Booking
                {
                    Id = Guid.NewGuid(),
                    BookingReference = "BK-829104",
                    SelectedSlotId = turfSlots[0].Id,
                    OfferId = turfOffer.Id,
                    CustomerName = "Kabir Singh",
                    PhoneNumber = "+91 96666 55555",
                    Email = "kabir@gmail.com",
                    NumberOfPeople = 1,
                    SpecialNote = "Turf booking for 5v5 game.",
                    Status = "Confirmed",
                    CreatedAt = DateTime.UtcNow.AddHours(-2)
                }
            };

            context.Bookings.AddRange(bookings);
            context.SaveChanges();
        }

        private static string HashPassword(string password)
        {
            using var sha256 = SHA256.Create();
            var bytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
            var builder = new StringBuilder();
            foreach (var b in bytes)
            {
                builder.Append(b.ToString("x2"));
            }
            return builder.ToString();
        }
    }
}
