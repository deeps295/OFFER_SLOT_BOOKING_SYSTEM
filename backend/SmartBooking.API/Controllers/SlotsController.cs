using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartBooking.API.DTOs;
using SmartBooking.API.Interfaces;

namespace SmartBooking.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SlotsController : ControllerBase
    {
        private readonly ISlotService _slotService;

        public SlotsController(ISlotService slotService)
        {
            _slotService = slotService;
        }

        [HttpGet]
        public async Task<IActionResult> GetSlots()
        {
            var slots = await _slotService.GetSlotsAsync();
            return Ok(slots);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetSlotById(Guid id)
        {
            var slot = await _slotService.GetSlotByIdAsync(id);
            if (slot == null)
            {
                return NotFound(new { Message = $"Slot with ID {id} was not found." });
            }
            return Ok(slot);
        }

        [HttpGet("~/api/offers/{offerId}/slots")]
        public async Task<IActionResult> GetSlotsByOfferId(Guid offerId)
        {
            var slots = await _slotService.GetSlotsByOfferIdAsync(offerId);
            return Ok(slots);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<IActionResult> CreateSlot([FromBody] CreateSlotDto dto)
        {
            try
            {
                var created = await _slotService.CreateSlotAsync(dto);
                return CreatedAtAction(nameof(GetSlotById), new { id = created.Id }, created);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateSlot(Guid id, [FromBody] UpdateSlotDto dto)
        {
            var updated = await _slotService.UpdateSlotAsync(id, dto);
            if (updated == null)
            {
                return NotFound(new { Message = $"Slot with ID {id} was not found." });
            }
            return Ok(updated);
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteSlot(Guid id)
        {
            var success = await _slotService.DeleteSlotAsync(id);
            if (!success)
            {
                return NotFound(new { Message = $"Slot with ID {id} was not found." });
            }
            return NoContent();
        }
    }
}
