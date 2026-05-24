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
    public class OffersController : ControllerBase
    {
        private readonly IOfferService _offerService;

        public System.DateTime RequestTime { get; set; }

        public OffersController(IOfferService offerService)
        {
            _offerService = offerService;
        }

        [HttpGet]
        public async Task<IActionResult> GetOffers(
            [FromQuery] string? category,
            [FromQuery] string? businessType,
            [FromQuery] string? status,
            [FromQuery] bool activeOnly = false)
        {
            var offers = await _offerService.GetOffersAsync(category, businessType, status, activeOnly);
            return Ok(offers);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetOfferById(Guid id)
        {
            var offer = await _offerService.GetOfferByIdAsync(id);
            if (offer == null)
            {
                return NotFound(new { Message = $"Offer with ID {id} was not found." });
            }
            return Ok(offer);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<IActionResult> CreateOffer([FromBody] CreateOfferDto dto)
        {
            try
            {
                var created = await _offerService.CreateOfferAsync(dto);
                return CreatedAtAction(nameof(GetOfferById), new { id = created.Id }, created);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateOffer(Guid id, [FromBody] UpdateOfferDto dto)
        {
            try
            {
                var updated = await _offerService.UpdateOfferAsync(id, dto);
                if (updated == null)
                {
                    return NotFound(new { Message = $"Offer with ID {id} was not found." });
                }
                return Ok(updated);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteOffer(Guid id)
        {
            var success = await _offerService.DeleteOfferAsync(id);
            if (!success)
            {
                return NotFound(new { Message = $"Offer with ID {id} was not found." });
            }
            return NoContent();
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("{id}/duplicate")]
        public async Task<IActionResult> DuplicateOffer(Guid id)
        {
            var duplicated = await _offerService.DuplicateOfferAsync(id);
            if (duplicated == null)
            {
                return NotFound(new { Message = $"Offer with ID {id} could not be duplicated." });
            }
            return CreatedAtAction(nameof(GetOfferById), new { id = duplicated.Id }, duplicated);
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("{id}/status")]
        public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] string status)
        {
            var updated = await _offerService.UpdateStatusAsync(id, status);
            if (updated == null)
            {
                return NotFound(new { Message = $"Offer with ID {id} was not found." });
            }
            return Ok(updated);
        }
    }
}
