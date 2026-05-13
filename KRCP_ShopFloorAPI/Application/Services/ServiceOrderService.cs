using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Configuration;
using KRCP_ShopFloorAPI.Application.DTOs;
using KRCP_ShopFloorAPI.Application.Interfaces;

namespace KRCP_ShopFloorAPI.Application.Services;

public class ServiceOrderService : IServiceOrderService
{
	private readonly IServiceOrderRepository _repository;
	public ServiceOrderService(IServiceOrderRepository repository)
	{
		_repository = repository;
	}

	public async Task<IEnumerable<ServiceOrderKanbanDto>> GetKanbanBoardAsync()
	{
		var entities = await _repository.GetAllServiceOrdersAsync();

		return entities.Select(e => new ServiceOrderKanbanDto
		{
			ServiceOrderId = e.ServiceOrderId,
			Code = e.Code,
			Status = e.Status,
			CurrentStage = e.CurrentStage ?? "Pendiente",
			IsAstApproved = e.IsAstApproved
		});
	}

	public async Task<ServiceOrderDetailDto> GetServiceOrderByIdAsync(long id)
	{
		if (id <= 0) return null;
		return await _repository.GetServiceOrderByIdAsync(id);
	}

	public async Task<DashboardKpiDto> GetDashboardKpisAsync()
	{
		return await _repository.GetDashboardKpisAsync();
	}

	public async Task<bool> UpdateOrderStatusAsync(long id, string newStatus)
	{
		if (id <= 0) return false;
		return await _repository.UpdateStatusAsync(id, newStatus);
	}

	public async Task<bool> RescheduleOrderAsync(long id, string reasonText)
	{
		if (id <= 0) return false;
		return await _repository.RescheduleOrderAsync(id, reasonText);
	}

	public async Task<bool> StartDowntimeAsync(long serviceOrderId, int downtimeReasonId)
	{
		if (serviceOrderId <= 0 || downtimeReasonId <= 0) return false;
		return await _repository.StartDowntimeAsync(serviceOrderId, downtimeReasonId);
	}

	public async Task<bool> StopDowntimeAsync(long serviceOrderId)
	{
		if (serviceOrderId <= 0) return false;
		return await _repository.StopDowntimeAsync(serviceOrderId);
	}

	public async Task<string> GetAiDiagnosticAsync(long serviceOrderId, string symptom)
	{
		string aiResponseText = "Sugerencia de IA (Simulada): Por favor revise los sistemas correspondientes al sintoma: " + symptom + ".";
		
		try 
		{
			var apiKey = Environment.GetEnvironmentVariable("GROQ_API_KEY");
			if (!string.IsNullOrEmpty(apiKey))
			{
				using var client = new HttpClient();
				client.DefaultRequestHeaders.Add("Authorization", "Bearer " + apiKey);

				var payload = new
				{
					model = "llama-3.1-8b-instant",
					messages = new[]
					{
						new { role = "system", content = "Eres un ingeniero mecanico experto. Da un diagnostico breve basado en el sintoma del equipo." },
						new { role = "user", content = symptom }
					}
				};

				var content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json");
				var response = await client.PostAsync("https://api.groq.com/openai/v1/chat/completions", content);

				if (response.IsSuccessStatusCode)
				{
					var jsonResponse = await response.Content.ReadAsStringAsync();
					var result = JsonDocument.Parse(jsonResponse);
					var choices = result.RootElement.GetProperty("choices");
					if (choices.GetArrayLength() > 0)
					{
						aiResponseText = choices[0].GetProperty("message").GetProperty("content").GetString() ?? aiResponseText;
					}
				}
				else 
				{
					var err = await response.Content.ReadAsStringAsync();
					aiResponseText = "Error HTTP " + response.StatusCode + ": " + err;
				}
			}
			else 
			{
				aiResponseText = "Clave de API de Groq no configurada en appsettings.json.";
			}
		}
		catch(Exception ex)
		{
			Console.WriteLine("Error con IA: " + ex.Message);
			aiResponseText = "Error al conectar con la IA de Groq. " + ex.Message;
		}

		await _repository.SaveAiDiagnosticAsync(serviceOrderId, symptom, aiResponseText, 0.95m);
		return aiResponseText;
	}
}
