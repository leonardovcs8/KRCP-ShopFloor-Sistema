namespace KRCP_ShopFloorAPI.Application.DTOs;

public class AiDiagnosticDto
{
	public string Diagnostic { get; set; } = string.Empty;
	public double ConfidenceScore { get; set; }
	public string SuggestedAction { get; set; } = string.Empty;
}