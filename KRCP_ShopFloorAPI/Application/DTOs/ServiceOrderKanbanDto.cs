namespace KRCP_ShopFloorAPI.Application.DTOs;

public class ServiceOrderKanbanDto
{
    public long ServiceOrderId { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string? CurrentStage { get; set; }
    public bool IsAstApproved { get; set; }
}