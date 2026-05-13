namespace KRCP_ShopFloorAPI.Application.Interfaces;

public interface IEmailService
{
    Task<bool> SendRescheduleEmailAsync(string orderCode, string reason);
}
