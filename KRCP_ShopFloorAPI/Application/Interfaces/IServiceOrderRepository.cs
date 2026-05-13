using KRCP_ShopFloorAPI.Domain.Entities;

using KRCP_ShopFloorAPI.Domain.Entities;
using KRCP_ShopFloorAPI.Application.DTOs;

namespace KRCP_ShopFloorAPI.Application.Interfaces;

public interface IServiceOrderRepository
{
    Task<IEnumerable<ServiceOrder>> GetAllServiceOrdersAsync();
    Task<ServiceOrderDetailDto> GetServiceOrderByIdAsync(long serviceOrderId);
    Task<DashboardKpiDto> GetDashboardKpisAsync();
    Task<bool> UpdateStatusAsync(long serviceOrderId, string newStatus);
    Task<bool> RescheduleOrderAsync(long serviceOrderId, string reasonText);
    Task<bool> StartDowntimeAsync(long serviceOrderId, int downtimeReasonId);
    Task<bool> StopDowntimeAsync(long serviceOrderId);
    Task<bool> SaveAiDiagnosticAsync(long serviceOrderId, string symptom, string suggestedDiagnosis, decimal confidenceScore);
}
