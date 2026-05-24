using System;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using SmartBooking.API.Data;
using SmartBooking.API.DTOs;
using SmartBooking.API.Interfaces;
using SmartBooking.API.Models;

namespace SmartBooking.API.Services
{
    public class BusinessService : IBusinessService
    {
        private readonly ApplicationDbContext _context;

        public BusinessService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<BusinessDto?> GetBusinessAsync()
        {
            var business = await _context.Businesses.FirstOrDefaultAsync();
            if (business == null) return null;

            return MapToDto(business);
        }

        public async Task<BusinessDto?> UpdateBusinessAsync(UpdateBusinessDto dto)
        {
            var business = await _context.Businesses.FirstOrDefaultAsync();
            if (business == null)
            {
                // Create one if it does not exist
                business = new Business { Id = Guid.NewGuid() };
                _context.Businesses.Add(business);
            }

            business.Name = dto.Name;
            business.BusinessType = dto.BusinessType;
            business.OwnerName = dto.OwnerName;
            business.PhoneNumber = dto.PhoneNumber;
            business.Email = dto.Email;
            business.Address = dto.Address;
            business.City = dto.City;
            business.LogoUrl = dto.LogoUrl;
            business.OpeningTime = dto.OpeningTime;
            business.ClosingTime = dto.ClosingTime;
            business.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return MapToDto(business);
        }

        private static BusinessDto MapToDto(Business b)
        {
            return new BusinessDto
            {
                Id = b.Id,
                Name = b.Name,
                BusinessType = b.BusinessType,
                OwnerName = b.OwnerName,
                PhoneNumber = b.PhoneNumber,
                Email = b.Email,
                Address = b.Address,
                City = b.City,
                LogoUrl = b.LogoUrl,
                OpeningTime = b.OpeningTime,
                ClosingTime = b.ClosingTime
            };
        }
    }
}
