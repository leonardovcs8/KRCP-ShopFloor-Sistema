using Microsoft.AspNetCore.Mvc;
using KRCP_ShopFloorAPI.Application.Interfaces;
using KRCP_ShopFloorAPI.Application.DTOs;

namespace KRCP_ShopFloorAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ServiceOrderController : ControllerBase
{
	private readonly IServiceOrderService _service;
	private readonly IEmailService _emailService;

	public ServiceOrderController(IServiceOrderService service, IEmailService emailService)
	{
		_service = service;
		_emailService = emailService;
	}

	[HttpGet("kanban")]
	public async Task<IActionResult> GetAllForKanban()
	{
		var result = await _service.GetKanbanBoardAsync();
		return Ok(result);
	}

	[HttpGet("kpis")]
	public async Task<IActionResult> GetDashboardKpis()
	{
		var result = await _service.GetDashboardKpisAsync();
		return Ok(result);
	}

	[HttpGet("{id}")]
	public async Task<IActionResult> GetById(long id)
	{
		var result = await _service.GetServiceOrderByIdAsync(id);
		if (result == null) return NotFound();
		return Ok(result);
	}

	[HttpPut("{id}/status")]
	public async Task<IActionResult> UpdateStatus(long id, [FromBody] string newStatus)
	{
		var result = await _service.UpdateOrderStatusAsync(id, newStatus);
		if (!result) return BadRequest("No se pudo actualizar el estado de la orden. Verifique el ID.");
		return Ok(new { Message = "Estado actualizado correctamente", NewStatus = newStatus });
	}

	[HttpPost("{id}/reschedule")]
	public async Task<IActionResult> Reschedule(long id, [FromBody] RescheduleRequest request)
	{
		if (string.IsNullOrWhiteSpace(request.ReasonText)) return BadRequest("El motivo no puede estar vacio.");
		
		var result = await _service.RescheduleOrderAsync(id, request.ReasonText);
		if (!result) return BadRequest("No se pudo reprogramar la orden. Verifique el ID.");

		// Enviar correo de alerta a traves de Resend
		await _emailService.SendRescheduleEmailAsync("OS-" + id.ToString(), request.ReasonText);

		return Ok(new { Message = "Orden reprogramada correctamente" });
	}

	[HttpPost("{id}/downtime/start")]
	public async Task<IActionResult> StartDowntime(long id, [FromBody] StartDowntimeRequest request)
	{
		if (request.DowntimeReasonId <= 0) return BadRequest("El ID del motivo es invalido.");
		var result = await _service.StartDowntimeAsync(id, request.DowntimeReasonId);
		if (!result) return BadRequest("No se pudo registrar el inicio de la parada.");
		return Ok(new { Message = "Parada iniciada correctamente" });
	}

	[HttpPost("{id}/downtime/stop")]
	public async Task<IActionResult> StopDowntime(long id)
	{
		var result = await _service.StopDowntimeAsync(id);
		if (!result) return BadRequest("No se pudo detener la parada (quizas no habia ninguna activa).");
		return Ok(new { Message = "Parada detenida correctamente" });
	}

	[HttpPost("{id}/diagnostic")]
	public async Task<IActionResult> GetDiagnostic(long id, [FromBody] AiDiagnosticRequest request)
	{
		if (string.IsNullOrWhiteSpace(request.InputSymptom)) return BadRequest("El sintoma no puede estar vacio.");
		var suggestion = await _service.GetAiDiagnosticAsync(id, request.InputSymptom);
		return Ok(new AiDiagnosticResponse { AiSuggestion = suggestion });
	}
}
