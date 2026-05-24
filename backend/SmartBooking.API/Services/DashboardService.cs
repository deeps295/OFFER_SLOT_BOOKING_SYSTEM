using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using SmartBooking.API.Data;
using SmartBooking.API.DTOs;
using SmartBooking.API.Interfaces;

namespace SmartBooking.API.Services
{
    public class DashboardService : IDashboardService
    {
        private readonly ApplicationDbContext _context;

        public DashboardService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<DashboardSummaryDto> GetDashboardSummaryAsync()
        {
            var today = DateTime.UtcNow.Date;

            // Basic metrics
            var totalOffers = await _context.Offers.CountAsync();
            var activeOffers = await _context.Offers.CountAsync(o => o.Status == "Active" && o.EndDate.Date >= today);
            
            var bookingsQuery = _context.Bookings.AsNoTracking();
            var totalBookings = await bookingsQuery.CountAsync();
            var todayBookings = await bookingsQuery.CountAsync(b => b.CreatedAt.Date == today);

            // Capacity metrics
            var activeSlots = await _context.OfferSlots
                .Include(s => s.Offer)
                .Where(s => s.Offer != null && s.Offer.Status == "Active" && s.Offer.EndDate.Date >= today)
                .ToListAsync();

            var totalCapacity = activeSlots.Sum(s => s.Capacity);
            var bookedSeats = activeSlots.Sum(s => s.BookedCount);
            var availableSeats = activeSlots.Sum(s => s.AvailableCount);

            double conversionRate = totalCapacity > 0 
                ? Math.Round(((double)bookedSeats / totalCapacity) * 100, 2) 
                : 0.0;

            // Trend: Last 7 Days Bookings
            var bookingTrends = new List<BookingTrendDto>();
            for (int i = 6; i >= 0; i--)
            {
                var targetDate = DateTime.UtcNow.AddDays(-i).Date;
                var count = await bookingsQuery.CountAsync(b => b.CreatedAt.Date == targetDate);
                
                bookingTrends.Add(new BookingTrendDto
                {
                    Date = targetDate.ToString("dd MMM"),
                    BookingsCount = count
                });
            }

            // Status Breakdown
            var statusGroups = await bookingsQuery
                .GroupBy(b => b.Status)
                .Select(g => new StatusBreakdownDto
                {
                    Status = g.Key,
                    Count = g.Count()
                })
                .ToListAsync();

            // Recent Bookings (Top 5)
            var recentBookings = await _context.Bookings
                .Include(b => b.Offer)
                .Include(b => b.Slot)
                .OrderByDescending(b => b.CreatedAt)
                .Take(5)
                .ToListAsync();

            var recentBookingsDtos = recentBookings.Select(b => new BookingDto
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
            }).ToList();

            return new DashboardSummaryDto
            {
                TotalOffers = totalOffers,
                ActiveOffers = activeOffers,
                TotalBookings = totalBookings,
                TodayBookings = todayBookings,
                TotalCapacity = totalCapacity,
                BookedSeats = bookedSeats,
                AvailableSeats = availableSeats,
                ConversionRate = conversionRate,
                BookingTrends = bookingTrends,
                StatusBreakdowns = statusGroups,
                RecentBookings = recentBookingsDtos
            };
        }
    }
}
