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
    public class SlotService : ISlotService
    {
        private readonly ApplicationDbContext _context;

        public SlotService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<SlotDto>> GetSlotsAsync()
        {
            var slots = await _context.OfferSlots
                .Include(s => s.Offer)
                .ToListAsync();

            return slots.Select(MapToDto);
        }

        public async Task<IEnumerable<SlotDto>> GetSlotsByOfferIdAsync(Guid offerId)
        {
            var slots = await _context.OfferSlots
                .Include(s => s.Offer)
                .Where(s => s.OfferId == offerId)
                .ToListAsync();

            return slots.Select(MapToDto);
        }

        public async Task<SlotDto?> GetSlotByIdAsync(Guid id)
        {
            var slot = await _context.OfferSlots
                .Include(s => s.Offer)
                .FirstOrDefaultAsync(s => s.Id == id);

            if (slot == null) return null;
            return MapToDto(slot);
        }

        public async Task<SlotDto> CreateSlotAsync(CreateSlotDto dto)
        {
            var offer = await _context.Offers.FindAsync(dto.OfferId);
            if (offer == null)
            {
                throw new ArgumentException("Offer not found.");
            }

            var slot = new OfferSlot
            {
                Id = Guid.NewGuid(),
                OfferId = dto.OfferId,
                SlotDate = dto.SlotDate.Date,
                StartTime = dto.StartTime,
                EndTime = dto.EndTime,
                Capacity = dto.Capacity,
                BookedCount = 0,
                Status = "Available",
                CreatedAt = DateTime.UtcNow
            };

            _context.OfferSlots.Add(slot);
            await _context.SaveChangesAsync();

            slot.Offer = offer;
            return MapToDto(slot);
        }

        public async Task<SlotDto?> UpdateSlotAsync(Guid id, UpdateSlotDto dto)
        {
            var slot = await _context.OfferSlots
                .Include(s => s.Offer)
                .FirstOrDefaultAsync(s => s.Id == id);

            if (slot == null) return null;

            slot.SlotDate = dto.SlotDate.Date;
            slot.StartTime = dto.StartTime;
            slot.EndTime = dto.EndTime;
            slot.Capacity = dto.Capacity;
            
            if (!string.IsNullOrEmpty(dto.Status))
            {
                slot.Status = dto.Status;
            }
            else
            {
                // Re-evaluate status based on capacity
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
            return MapToDto(slot);
        }

        public async Task<bool> DeleteSlotAsync(Guid id)
        {
            var slot = await _context.OfferSlots.FindAsync(id);
            if (slot == null) return false;

            _context.OfferSlots.Remove(slot);
            await _context.SaveChangesAsync();
            return true;
        }

        private static SlotDto MapToDto(OfferSlot s)
        {
            return new SlotDto
            {
                Id = s.Id,
                OfferId = s.OfferId,
                OfferTitle = s.Offer?.Title ?? "Pulse Fitness Pass",
                SlotDate = s.SlotDate,
                StartTime = s.StartTime,
                EndTime = s.EndTime,
                Capacity = s.Capacity,
                BookedCount = s.BookedCount,
                AvailableCount = s.AvailableCount,
                Status = s.Status,
                CreatedAt = s.CreatedAt
            };
        }
    }
}
