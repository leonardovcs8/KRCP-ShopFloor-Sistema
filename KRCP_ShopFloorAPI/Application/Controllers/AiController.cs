using Microsoft.AspNetCore.Mvc;
using KRCP_ShopFloorAPI.Application.Interfaces;

namespace KRCP_ShopFloorAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AiController : ControllerBase
{
    private readonly IAiService _aiService;

    public AiController(IAiService aiService)
    {
        _aiService = aiService;
    }

    [HttpPost("analyze/{id}")]
    public async Task<IActionResult> Analyze(long id, [FromBody] AiRequestDto request)
    {
        var result = await _aiService.GetPredictiveDiagnosticAsync(id, request.Symptom);
        return Ok(result);
    }
}