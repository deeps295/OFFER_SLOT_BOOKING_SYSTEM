using System.Collections.Generic;

namespace SmartBooking.API.DTOs
{
    public class DashboardSummaryDto
    {
        public int TotalOffers { get; set; }
        public int ActiveOffers { get; set; }
        public int TotalBookings { get; set; }
        public int TodayBookings { get; set; }
        public int TotalCapacity { get; set; }
        public int BookedSeats { get; set; }
        public int AvailableSeats { get; set; }
        public double ConversionRate { get; set; }

        public List<BookingTrendDto> BookingTrends { get; set; } = new();
        public List<StatusBreakdownDto> StatusBreakdowns { get; set; } = new();
        public List<BookingDto> RecentBookings { get; set; } = new();
    }

    public class BookingTrendDto
    {
        public string Date { get; set; } = string.Empty;
        public int BookingsCount { get; set; }
    }

    public class StatusBreakdownDto
    {
        public string Status { get; set; } = string.Empty;
        public int Count { get; set; }
    }
}
