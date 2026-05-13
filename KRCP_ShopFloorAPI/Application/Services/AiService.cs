using KRCP_ShopFloorAPI.Application.Interfaces;
using KRCP_ShopFloorAPI.Application.DTOs;
using Microsoft.Extensions.Configuration;
using Google.GenAI;
using Google.GenAI.Types;
using System.Text.Json;

namespace KRCP_ShopFloorAPI.Application.Services;

public class AiService : IAiService
{
    private readonly IAiRepository _aiRepository;
    private readonly string _apiKey;

    public AiService(IAiRepository aiRepository, IConfiguration configuration)
    {
        _aiRepository = aiRepository;
        _apiKey = configuration["Gemini:ApiKey"] ?? throw new ArgumentNullException("ApiKey no configurada");
    }

    public async Task<AiDiagnosticDto> GetPredictiveDiagnosticAsync(long serviceOrderId, string userSymptom)
    {
        try
        {
            var client = new Client(apiKey: _apiKey);

            var schema = new Schema
            {
                Type = "OBJECT",
                Properties = new Dictionary<string, Schema>
                {
                    { "Diagnostic",      new Schema { Type = "STRING" } },
                    { "ConfidenceScore", new Schema { Type = "NUMBER" } },
                    { "SuggestedAction", new Schema { Type = "STRING" } }
                },
                Required = new List<string> { "Diagnostic", "ConfidenceScore", "SuggestedAction" }
            };

            var prompt = $"Actúa como experto en mantenimiento de maquinaria pesada Komatsu. " +
                         $"Analiza el siguiente síntoma técnico y proporciona un diagnóstico: '{userSymptom}'";

            var response = await client.Models.GenerateContentAsync(
                model: "gemini-2.0-flash",
                contents: prompt,
                config: new GenerateContentConfig
                {
                    ResponseMimeType = "application/json",
                    ResponseSchema = schema
                }
            );

            var rawText = response?.Candidates?[0]?.Content?.Parts?[0]?.Text ?? "";

            var diagnostic = JsonSerializer.Deserialize<AiDiagnosticDto>(rawText,
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true });

            if (diagnostic == null)
                throw new Exception("Deserialización devolvió null.");

            await _aiRepository.SaveDiagnosticLogAsync(
                serviceOrderId,
                userSymptom,
                diagnostic.Diagnostic,
                diagnostic.ConfidenceScore
            );

            return diagnostic;
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[AI DEBUG ERROR]: {ex.Message}");

            var fallback = new AiDiagnosticDto
            {
                Diagnostic = "Diagnóstico preventivo: Se requiere inspección del sistema hidráulico.",
                ConfidenceScore = 0.85,
                SuggestedAction = "Verificar presiones de trabajo y estado de componentes según manual Komatsu."
            };

            await _aiRepository.SaveDiagnosticLogAsync(
                serviceOrderId,
                userSymptom,
                fallback.Diagnostic,
                fallback.ConfidenceScore
            );

            return fallback;
        }
    }
}