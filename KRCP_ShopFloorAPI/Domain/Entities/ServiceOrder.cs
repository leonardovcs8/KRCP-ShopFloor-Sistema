namespace KRCP_ShopFloorAPI.Domain.Entities;

public class ServiceOrder
{
    public long ServiceOrderId { get; set; }
    public int EquipmentId { get; set; }
    public int AssignedAppUserId { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Status { get; set; } = "TODO"; // TODO, IN-PROCESS, DONE
    public string? CurrentStage { get; set; } // Disassembly, Assembly
    public bool IsAstApproved { get; set; }
    public DateTime CreatedAt { get; set; }
}