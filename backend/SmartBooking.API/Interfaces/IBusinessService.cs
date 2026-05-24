using System;
using System.Threading.Tasks;
using SmartBooking.API.DTOs;

namespace SmartBooking.API.Interfaces
{
    public interface IBusinessService
    {
        Task<BusinessDto?> GetBusinessAsync();
        Task<BusinessDto?> UpdateBusinessAsync(UpdateBusinessDto dto);
    }
}
