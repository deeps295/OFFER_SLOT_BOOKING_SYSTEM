using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using SmartBooking.API.Data;
using SmartBooking.API.DTOs;
using SmartBooking.API.Interfaces;
using SmartBooking.API.Models;

namespace SmartBooking.API.Services
{
    public class BookingService : IBookingService
    {
        private readonly ApplicationDbContext _context;

        public BookingService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<BookingDto>> GetBookingsAsync(string? status, string? search)
        {
            var query = _context.Bookings
                .Include(b => b.Slot)
                .Include(b => b.Offer)
                .AsQueryable();

            if (!string.IsNullOrEmpty(status))
            {
                query = query.Where(b => b.Status == status);
            }

            if (!string.IsNullOrEmpty(search))
            {
                var lowerSearch = search.ToLower();
                query = query.Where(b => b.CustomerName.ToLower().Contains(lowerSearch) || 
                                         b.BookingReference.ToLower().Contains(lowerSearch) ||
                                         b.PhoneNumber.Contains(lowerSearch) ||
                                         b.Email.ToLower().Contains(lowerSearch));
            }

            var bookings = await query.OrderByDescending(b => b.CreatedAt).ToListAsync();
            return bookings.Select(MapToDto);
        }

        public async Task<BookingDto?> GetBookingByIdAsync(Guid id)
        {
            var booking = await _context.Bookings
                .Include(b => b.Slot)
                .Include(b => b.Offer)
                .FirstOrDefaultAsync(b => b.Id == id);

            if (booking == null) return null;
            return MapToDto(booking);
        }

        public async Task<BookingDto?> GetBookingByReferenceAsync(string reference)
        {
            var booking = await _context.Bookings
                .Include(b => b.Slot)
                .Include(b => b.Offer)
                .FirstOrDefaultAsync(b => b.BookingReference.ToLower() == reference.ToLower());

            if (booking == null) return null;
            return MapToDto(booking);
        }

        public async Task<BookingDto> CreateBookingAsync(CreateBookingDto dto)
        {
            var slot = await _context.OfferSlots
                .Include(s => s.Offer)
                .FirstOrDefaultAsync(s => s.Id == dto.SelectedSlotId);

            if (slot == null)
            {
                throw new ArgumentException("Selected slot was not found.");
            }

            var offer = slot.Offer;
            if (offer == null || offer.IsDeleted)
            {
                throw new InvalidOperationException("The associated offer is no longer available.");
            }

            // Validation 1: Slot Status
            if (slot.Status != "Available")
            {
                throw new InvalidOperationException($"This slot is currently marked as {slot.Status}.");
            }

            // Validation 2: Offer Expired
            if (offer.Status != "Active")
            {
                throw new InvalidOperationException("The offer is not active at this time.");
            }
            if (offer.EndDate.Date < DateTime.UtcNow.Date)
            {
                throw new InvalidOperationException("The offer timeframe has expired.");
            }

            // Validation 3: Capacity Available
            if (slot.AvailableCount < dto.NumberOfPeople)
            {
                throw new InvalidOperationException($"Insufficient capacity. Only {slot.AvailableCount} seats left in this slot.");
            }

            // Validation 4: Max Booking Per Customer
            var existingBookingsCount = await _context.Bookings
                .Where(b => b.OfferId == offer.Id && 
                            b.Status != "Cancelled" && 
                            (b.PhoneNumber == dto.PhoneNumber || (!string.IsNullOrEmpty(dto.Email) && b.Email == dto.Email)))
                .SumAsync(b => b.NumberOfPeople);

            if (existingBookingsCount + dto.NumberOfPeople > offer.MaxBookingPerCustomer)
            {
                throw new InvalidOperationException($"Booking limit exceeded. Maximum booking allowed per customer for this offer is {offer.MaxBookingPerCustomer}. You already booked {existingBookingsCount}.");
            }

            // Generate Unique Booking Reference
            string reference = await GenerateUniqueReferenceAsync();

            var booking = new Booking
            {
                Id = Guid.NewGuid(),
                BookingReference = reference,
                SelectedSlotId = slot.Id,
                OfferId = offer.Id,
                CustomerName = dto.CustomerName,
                PhoneNumber = dto.PhoneNumber,
                Email = dto.Email,
                NumberOfPeople = dto.NumberOfPeople,
                SpecialNote = dto.SpecialNote,
                Status = "Confirmed", // Defaults to Confirmed
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            // Update Slot Booked Count
            slot.BookedCount += dto.NumberOfPeople;
            if (slot.BookedCount >= slot.Capacity)
            {
                slot.Status = "Full";
            }

            _context.Bookings.Add(booking);
            await _context.SaveChangesAsync();

            // Set navigation fields for mapping
            booking.Slot = slot;
            booking.Offer = offer;

            return MapToDto(booking);
        }

        public async Task<BookingDto?> UpdateBookingStatusAsync(Guid id, string status)
        {
            var booking = await _context.Bookings
                .Include(b => b.Slot)
                .Include(b => b.Offer)
                .FirstOrDefaultAsync(b => b.Id == id);

            if (booking == null) return null;

            var oldStatus = booking.Status;
            var newStatus = status;

            if (oldStatus == newStatus) return MapToDto(booking);

            // Re-adjust slot booked counts based on status change
            if (newStatus == "Cancelled" && oldStatus != "Cancelled")
            {
                if (booking.Slot != null)
                {
                    booking.Slot.BookedCount = Math.Max(0, booking.Slot.BookedCount - booking.NumberOfPeople);
                    if (booking.Slot.BookedCount < booking.Slot.Capacity)
                    {
                        booking.Slot.Status = "Available";
                    }
                }
            }
            else if (oldStatus == "Cancelled" && newStatus != "Cancelled")
            {
                // Moving back to an active booking state, check if slot has room
                if (booking.Slot != null)
                {
                    if (booking.Slot.AvailableCount < booking.NumberOfPeople)
                    {
                        throw new InvalidOperationException("Cannot reinstate booking. The selected slot is now fully booked.");
                    }
                    booking.Slot.BookedCount += booking.NumberOfPeople;
                    if (booking.Slot.BookedCount >= booking.Slot.Capacity)
                    {
                        booking.Slot.Status = "Full";
                    }
                }
            }

            booking.Status = newStatus;
            booking.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return MapToDto(booking);
        }

        public async Task<string> ExportBookingsCsvAsync()
        {
            var bookings = await _context.Bookings
                .Include(b => b.Offer)
                .Include(b => b.Slot)
                .OrderByDescending(b => b.CreatedAt)
                .ToListAsync();

            var csvBuilder = new StringBuilder();
            csvBuilder.AppendLine("Booking Reference,Customer Name,Phone,Email,Offer Title,Slot Date,Slot Time,People,Special Note,Status,Created At");

            foreach (var b in bookings)
            {
                var slotDate = b.Slot?.SlotDate.ToString("yyyy-MM-dd") ?? "";
                var slotTime = b.Slot != null ? $"{b.Slot.StartTime} - {b.Slot.EndTime}" : "";
                var offerTitle = b.Offer?.Title.Replace(",", " ") ?? "";
                var note = b.SpecialNote.Replace(",", " ").Replace("\n", " ").Replace("\r", "") ?? "";
                var customerName = b.CustomerName.Replace(",", " ") ?? "";

                csvBuilder.AppendLine($"{b.BookingReference},{customerName},{b.PhoneNumber},{b.Email},{offerTitle},{slotDate},{slotTime},{b.NumberOfPeople},{note},{b.Status},{b.CreatedAt:yyyy-MM-dd HH:mm:ss}");
            }

            return csvBuilder.ToString();
        }

        private async Task<string> GenerateUniqueReferenceAsync()
        {
            var random = new Random();
            string reference = string.Empty;
            bool isUnique = false;

            while (!isUnique)
            {
                int code = random.Next(100000, 999999);
                reference = $"BK-{code}";
                isUnique = !await _context.Bookings.AnyAsync(b => b.BookingReference == reference);
            }

            return reference;
        }

        private static BookingDto MapToDto(Booking b)
        {
            return new BookingDto
            {
                Id = b.Id,
                BookingReference = b.BookingReference,
                SelectedSlotId = b.SelectedSlotId,
                SlotTimeRange = b.Slot != null ? $"{b.Slot.StartTime} - {b.Slot.EndTime}" : "N/A",
                SlotDate = b.Slot?.SlotDate ?? DateTime.MinValue,
                OfferId = b.OfferId,
                OfferTitle = b.Offer?.Title ?? "Deleted Offer",
                OfferPrice = b.Offer?.OfferPrice ?? 0m,
                CustomerName = b.CustomerName,
                PhoneNumber = b.PhoneNumber,
                Email = b.Email,
                NumberOfPeople = b.NumberOfPeople,
                SpecialNote = b.SpecialNote,
                Status = b.Status,
                CreatedAt = b.CreatedAt,
                UpdatedAt = b.UpdatedAt
            };
        }
    }
}
