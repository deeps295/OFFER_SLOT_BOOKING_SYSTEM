using System;
using System.Text;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartBooking.API.DTOs;
using SmartBooking.API.Interfaces;

namespace SmartBooking.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class BookingsController : ControllerBase
    {
        private readonly IBookingService _bookingService;

        public BookingsController(IBookingService bookingService)
        {
            _bookingService = bookingService;
        }

        [HttpGet]
        public async Task<IActionResult> GetBookings(
            [FromQuery] string? status,
            [FromQuery] string? search)
        {
            var bookings = await _bookingService.GetBookingsAsync(status, search);
            return Ok(bookings);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetBookingById(Guid id)
        {
            var booking = await _bookingService.GetBookingByIdAsync(id);
            if (booking == null)
            {
                return NotFound(new { Message = $"Booking with ID {id} was not found." });
            }
            return Ok(booking);
        }

        [HttpGet("ref/{reference}")]
        public async Task<IActionResult> GetBookingByReference(string reference)
        {
            var booking = await _bookingService.GetBookingByReferenceAsync(reference);
            if (booking == null)
            {
                return NotFound(new { Message = $"Booking with Reference {reference} was not found." });
            }
            return Ok(booking);
        }

        [HttpPost]
        public async Task<IActionResult> CreateBooking([FromBody] CreateBookingDto dto)
        {
            try
            {
                var created = await _bookingService.CreateBookingAsync(dto);
                return CreatedAtAction(nameof(GetBookingById), new { id = created.Id }, created);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return UnprocessableEntity(new { Message = ex.Message });
            }
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("{id}/status")]
        public async Task<IActionResult> UpdateBookingStatus(Guid id, [FromBody] UpdateBookingStatusDto dto)
        {
            try
            {
                var updated = await _bookingService.UpdateBookingStatusAsync(id, dto.Status);
                if (updated == null)
                {
                    return NotFound(new { Message = $"Booking with ID {id} was not found." });
                }
                return Ok(updated);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("export")]
        public async Task<IActionResult> ExportBookings()
        {
            var csv = await _bookingService.ExportBookingsCsvAsync();
            var bytes = Encoding.UTF8.GetBytes(csv);
            return File(bytes, "text/csv", $"bookings_export_{DateTime.UtcNow:yyyyMMddHHmmss}.csv");
        }
    }
}
