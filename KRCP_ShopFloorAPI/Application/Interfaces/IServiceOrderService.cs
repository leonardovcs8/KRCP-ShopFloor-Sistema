using KRCP_ShopFloorAPI.Application.DTOs;

namespace KRCP_ShopFloorAPI.Application.Interfaces;

public interface IServiceOrderService
{
    Task<IEnumerable<ServiceOrderKanbanDto>> GetKanbanBoardAsync();
    Task<ServiceOrderDetailDto> GetServiceOrderByIdAsync(long id);
    Task<DashboardKpiDto> GetDashboardKpisAsync();
    Task<bool> UpdateOrderStatusAsync(long id, string newStatus);
    Task<bool> RescheduleOrderAsync(long id, string reasonText);
    Task<bool> StartDowntimeAsync(long serviceOrderId, int downtimeReasonId);
    Task<bool> StopDowntimeAsync(long serviceOrderId);
    Task<string> GetAiDiagnosticAsync(long serviceOrderId, string symptom);
}
