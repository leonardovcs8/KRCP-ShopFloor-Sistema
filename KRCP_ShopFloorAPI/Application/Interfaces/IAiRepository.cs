namespace KRCP_ShopFloorAPI.Application.Interfaces;

public interface IAiRepository
{
    /// <summary>
    /// Guarda el log del diagnóstico generado por la IA en la base de datos.
    /// </summary>
    Task<bool> SaveDiagnosticLogAsync(long serviceOrderId, string symptom, string suggestion, double score);
}