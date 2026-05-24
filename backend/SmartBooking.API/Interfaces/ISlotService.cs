using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using SmartBooking.API.DTOs;

namespace SmartBooking.API.Interfaces
{
    public interface ISlotService
    {
        Task<IEnumerable<SlotDto>> GetSlotsAsync();
        Task<IEnumerable<SlotDto>> GetSlotsByOfferIdAsync(Guid offerId);
        Task<SlotDto?> GetSlotByIdAsync(Guid id);
        Task<SlotDto> CreateSlotAsync(CreateSlotDto dto);
        Task<SlotDto?> UpdateSlotAsync(Guid id, UpdateSlotDto dto);
        Task<bool> DeleteSlotAsync(Guid id);
    }
}
