namespace KRCP_ShopFloorAPI.Application.DTOs;

public class DashboardKpiDto
{
    public int ActiveOrders { get; set; }
    public string CycleTime { get; set; }
    public string Efficiency { get; set; }
    public int DowntimesToday { get; set; }
}
