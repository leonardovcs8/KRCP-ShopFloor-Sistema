namespace KRCP_ShopFloorAPI.Domain.Entities;

public class AppUser
{
    public int AppUserId { get; set; }
    public int AppUserRoleId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public bool IsActive { get; set; }
}