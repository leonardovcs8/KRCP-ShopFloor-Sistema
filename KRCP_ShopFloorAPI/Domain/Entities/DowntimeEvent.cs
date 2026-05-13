namespace KRCP_ShopFloorAPI.Domain.Entities;

public class DowntimeEvent
{
    public long DowntimeEventId { get; set; }
    public long ServiceOrderId { get; set; }
    public int DowntimeReasonId { get; set; }
    public DateTime StartTime { get; set; }
    public DateTime? EndTime { get; set; }
    public string? Comments { get; set; }
}