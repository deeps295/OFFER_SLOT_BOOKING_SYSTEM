using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using SmartBooking.API.Data;
using SmartBooking.API.DTOs;
using SmartBooking.API.Interfaces;
using SmartBooking.API.Models;

namespace SmartBooking.API.Services
{
    public class OfferService : IOfferService
    {
        private readonly ApplicationDbContext _context;

        public OfferService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<OfferDto>> GetOffersAsync(string? category, string? businessType, string? status, bool activeOnly)
        {
            var query = _context.Offers
                .Include(o => o.Business)
                .Include(o => o.Slots)
                .AsQueryable();

            if (activeOnly)
            {
                query = query.Where(o => o.Status == "Active" && o.EndDate.Date >= DateTime.UtcNow.Date);
            }
            else if (!string.IsNullOrEmpty(status))
            {
                query = query.Where(o => o.Status == status);
            }

            if (!string.IsNullOrEmpty(category))
            {
                query = query.Where(o => o.Category.ToLower() == category.ToLower());
            }

            if (!string.IsNullOrEmpty(businessType))
            {
                query = query.Where(o => o.Business != null && o.Business.BusinessType.ToLower() == businessType.ToLower());
            }

            var offers = await query.ToListAsync();
            return offers.Select(MapToDto);
        }

        public async Task<OfferDto?> GetOfferByIdAsync(Guid id)
        {
            var offer = await _context.Offers
                .Include(o => o.Business)
                .Include(o => o.Slots)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (offer == null) return null;
            return MapToDto(offer);
        }

        public async Task<OfferDto> CreateOfferAsync(CreateOfferDto dto)
        {
            if (dto.OfferPrice >= dto.OriginalPrice)
            {
                throw new ArgumentException("Offer price must be less than original price.");
            }

            var business = await _context.Businesses.FirstOrDefaultAsync();
            var businessId = business?.Id ?? Guid.Empty;

            if (businessId == Guid.Empty)
            {
                // Create a temporary business if none exists
                var tempBusiness = new Business
                {
                    Id = Guid.NewGuid(),
                    Name = "Demo Business",
                    BusinessType = dto.Category
                };
                _context.Businesses.Add(tempBusiness);
                await _context.SaveChangesAsync();
                businessId = tempBusiness.Id;
            }

            var discount = ((dto.OriginalPrice - dto.OfferPrice) / dto.OriginalPrice) * 100;

            var offer = new Offer
            {
                Id = Guid.NewGuid(),
                BusinessId = businessId,
                Title = dto.Title,
                Description = dto.Description,
                Category = dto.Category,
                OriginalPrice = dto.OriginalPrice,
                OfferPrice = dto.OfferPrice,
                DiscountPercentage = Math.Round(discount, 2),
                StartDate = dto.StartDate,
                EndDate = dto.EndDate,
                StartTime = dto.StartTime,
                EndTime = dto.EndTime,
                Capacity = dto.Capacity,
                MaxBookingPerCustomer = dto.MaxBookingPerCustomer,
                TermsAndConditions = dto.TermsAndConditions,
                Status = dto.Status,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Offers.Add(offer);
            await _context.SaveChangesAsync();

            // Automatically generate default slots based on dates if start/end date matches
            // In a real app we might do this via Background Tasks, here we can generate standard slots
            await GenerateDefaultSlotsForOffer(offer);

            // Fetch again with slots
            var createdOffer = await _context.Offers
                .Include(o => o.Business)
                .Include(o => o.Slots)
                .FirstAsync(o => o.Id == offer.Id);

            return MapToDto(createdOffer);
        }

        public async Task<OfferDto?> UpdateOfferAsync(Guid id, UpdateOfferDto dto)
        {
            if (dto.OfferPrice >= dto.OriginalPrice)
            {
                throw new ArgumentException("Offer price must be less than original price.");
            }

            var offer = await _context.Offers
                .Include(o => o.Slots)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (offer == null) return null;

            var discount = ((dto.OriginalPrice - dto.OfferPrice) / dto.OriginalPrice) * 100;

            offer.Title = dto.Title;
            offer.Description = dto.Description;
            offer.Category = dto.Category;
            offer.OriginalPrice = dto.OriginalPrice;
            offer.OfferPrice = dto.OfferPrice;
            offer.DiscountPercentage = Math.Round(discount, 2);
            offer.StartDate = dto.StartDate;
            offer.EndDate = dto.EndDate;
            offer.StartTime = dto.StartTime;
            offer.EndTime = dto.EndTime;
            offer.Capacity = dto.Capacity;
            offer.MaxBookingPerCustomer = dto.MaxBookingPerCustomer;
            offer.TermsAndConditions = dto.TermsAndConditions;
            offer.Status = dto.Status;
            offer.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            // Update associated slots capacity
            foreach (var slot in offer.Slots)
            {
                slot.Capacity = offer.Capacity;
                if (slot.BookedCount >= slot.Capacity)
                {
                    slot.Status = "Full";
                }
                else
                {
                    slot.Status = "Available";
                }
            }
            await _context.SaveChangesAsync();

            var updatedOffer = await _context.Offers
                .Include(o => o.Business)
                .Include(o => o.Slots)
                .FirstAsync(o => o.Id == offer.Id);

            return MapToDto(updatedOffer);
        }

        public async Task<bool> DeleteOfferAsync(Guid id)
        {
            var offer = await _context.Offers.FirstOrDefaultAsync(o => o.Id == id);
            if (offer == null) return false;

            offer.IsDeleted = true;
            offer.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<OfferDto?> DuplicateOfferAsync(Guid id)
        {
            var sourceOffer = await _context.Offers
                .Include(o => o.Slots)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (sourceOffer == null) return null;

            var newOffer = new Offer
            {
                Id = Guid.NewGuid(),
                BusinessId = sourceOffer.BusinessId,
                Title = $"{sourceOffer.Title} (Copy)",
                Description = sourceOffer.Description,
                Category = sourceOffer.Category,
                OriginalPrice = sourceOffer.OriginalPrice,
                OfferPrice = sourceOffer.OfferPrice,
                DiscountPercentage = sourceOffer.DiscountPercentage,
                StartDate = sourceOffer.StartDate,
                EndDate = sourceOffer.EndDate,
                StartTime = sourceOffer.StartTime,
                EndTime = sourceOffer.EndTime,
                Capacity = sourceOffer.Capacity,
                MaxBookingPerCustomer = sourceOffer.MaxBookingPerCustomer,
                TermsAndConditions = sourceOffer.TermsAndConditions,
                Status = "Draft", // Always duplicate as draft
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Offers.Add(newOffer);
            await _context.SaveChangesAsync();

            // Duplicate active slots as new slots
            foreach (var slot in sourceOffer.Slots)
            {
                var newSlot = new OfferSlot
                {
                    Id = Guid.NewGuid(),
                    OfferId = newOffer.Id,
                    SlotDate = slot.SlotDate,
                    StartTime = slot.StartTime,
                    EndTime = slot.EndTime,
                    Capacity = slot.Capacity,
                    BookedCount = 0,
                    Status = "Available"
                };
                _context.OfferSlots.Add(newSlot);
            }
            await _context.SaveChangesAsync();

            return await GetOfferByIdAsync(newOffer.Id);
        }

        public async Task<OfferDto?> UpdateStatusAsync(Guid id, string status)
        {
            var offer = await _context.Offers.FirstOrDefaultAsync(o => o.Id == id);
            if (offer == null) return null;

            offer.Status = status;
            offer.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return await GetOfferByIdAsync(id);
        }

        private async Task GenerateDefaultSlotsForOffer(Offer offer)
        {
            // Seed a slot for tomorrow as default
            var slotDate = DateTime.UtcNow.Date.AddDays(1);
            var defaultSlot = new OfferSlot
            {
                Id = Guid.NewGuid(),
                OfferId = offer.Id,
                SlotDate = slotDate,
                StartTime = offer.StartTime,
                EndTime = offer.EndTime,
                Capacity = offer.Capacity,
                BookedCount = 0,
                Status = "Available"
            };

            _context.OfferSlots.Add(defaultSlot);
            await _context.SaveChangesAsync();
        }

        private static OfferDto MapToDto(Offer o)
        {
            return new OfferDto
            {
                Id = o.Id,
                BusinessId = o.BusinessId,
                BusinessName = o.Business?.Name ?? "Pulse Fitness Arena",
                Title = o.Title,
                Description = o.Description,
                Category = o.Category,
                OriginalPrice = o.OriginalPrice,
                OfferPrice = o.OfferPrice,
                DiscountPercentage = o.DiscountPercentage,
                StartDate = o.StartDate,
                EndDate = o.EndDate,
                StartTime = o.StartTime,
                EndTime = o.EndTime,
                Capacity = o.Capacity,
                MaxBookingPerCustomer = o.MaxBookingPerCustomer,
                TermsAndConditions = o.TermsAndConditions,
                Status = o.Status,
                CreatedAt = o.CreatedAt,
                UpdatedAt = o.UpdatedAt,
                Slots = o.Slots.Select(s => new SlotDto
                {
                    Id = s.Id,
                    OfferId = s.OfferId,
                    OfferTitle = o.Title,
                    SlotDate = s.SlotDate,
                    StartTime = s.StartTime,
                    EndTime = s.EndTime,
                    Capacity = s.Capacity,
                    BookedCount = s.BookedCount,
                    AvailableCount = s.AvailableCount,
                    Status = s.Status,
                    CreatedAt = s.CreatedAt
                }).ToList()
            };
        }
    }
}
