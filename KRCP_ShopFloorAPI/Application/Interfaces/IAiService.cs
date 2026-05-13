using KRCP_ShopFloorAPI.Application.DTOs;

namespace KRCP_ShopFloorAPI.Application.Interfaces;

public interface IAiService
{
    /// <summary>
    /// Genera un diagnóstico predictivo basado en el síntoma y lo persiste en la base de datos.
    /// </summary>
    /// <param name="serviceOrderId">ID de la orden de servicio</param>
    /// <param name="userSymptom">Descripción del problema ingresada por el técnico</param>
    Task<AiDiagnosticDto> GetPredictiveDiagnosticAsync(long serviceOrderId, string userSymptom);
}