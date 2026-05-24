using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using SmartBooking.API.DTOs;

namespace SmartBooking.API.Interfaces
{
    public interface IBookingService
    {
        Task<IEnumerable<BookingDto>> GetBookingsAsync(string? status, string? search);
        Task<BookingDto?> GetBookingByIdAsync(Guid id);
        Task<BookingDto?> GetBookingByReferenceAsync(string reference);
        Task<BookingDto> CreateBookingAsync(CreateBookingDto dto);
        Task<BookingDto?> UpdateBookingStatusAsync(Guid id, string status);
        Task<string> ExportBookingsCsvAsync();
    }
}
