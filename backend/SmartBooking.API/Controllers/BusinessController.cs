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
    public class BusinessController : ControllerBase
    {
        private readonly IBusinessService _businessService;

        public BusinessController(IBusinessService businessService)
        {
            _businessService = businessService;
        }

        [HttpGet]
        public async Task<IActionResult> GetBusiness()
        {
            var business = await _businessService.GetBusinessAsync();
            if (business == null)
            {
                return NotFound(new { Message = "Business profile not found." });
            }
            return Ok(business);
        }

        [Authorize(Roles = "Admin")]
        [HttpPut]
        public async Task<IActionResult> UpdateBusiness([FromBody] UpdateBusinessDto dto)
        {
            var updated = await _businessService.UpdateBusinessAsync(dto);
            if (updated == null)
            {
                return NotFound(new { Message = "Business profile could not be updated." });
            }
            return Ok(updated);
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateBusinessWithId(Guid id, [FromBody] UpdateBusinessDto dto)
        {
            // For convenience, we update the main business settings
            var updated = await _businessService.UpdateBusinessAsync(dto);
            if (updated == null)
            {
                return NotFound(new { Message = "Business profile could not be updated." });
            }
            return Ok(updated);
        }
    }
}
