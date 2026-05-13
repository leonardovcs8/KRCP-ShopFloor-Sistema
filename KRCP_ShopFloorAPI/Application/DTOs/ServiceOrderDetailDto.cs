namespace KRCP_ShopFloorAPI.Application.DTOs;

public class ServiceOrderDetailDto
{
    public long ServiceOrderId { get; set; }
    public string Code { get; set; }
    public string Status { get; set; }
    public string CurrentStage { get; set; }
    public bool IsAstApproved { get; set; }
    public bool HasActiveDowntime { get; set; }
}
