using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using SmartBooking.API.DTOs;

namespace SmartBooking.API.Interfaces
{
    public interface IOfferService
    {
        Task<IEnumerable<OfferDto>> GetOffersAsync(string? category, string? businessType, string? status, bool activeOnly);
        Task<OfferDto?> GetOfferByIdAsync(Guid id);
        Task<OfferDto> CreateOfferAsync(CreateOfferDto dto);
        Task<OfferDto?> UpdateOfferAsync(Guid id, UpdateOfferDto dto);
        Task<bool> DeleteOfferAsync(Guid id);
        Task<OfferDto?> DuplicateOfferAsync(Guid id);
        Task<OfferDto?> UpdateStatusAsync(Guid id, string status);
    }
}
