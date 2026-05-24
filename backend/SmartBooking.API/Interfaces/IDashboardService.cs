using System.Threading.Tasks;
using SmartBooking.API.DTOs;

namespace SmartBooking.API.Interfaces
{
    public interface IDashboardService
    {
        Task<DashboardSummaryDto> GetDashboardSummaryAsync();
    }
}
