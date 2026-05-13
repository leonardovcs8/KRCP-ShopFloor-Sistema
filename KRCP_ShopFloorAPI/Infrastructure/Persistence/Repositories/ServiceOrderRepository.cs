using System.Data;
using Dapper;
using KRCP_ShopFloorAPI.Application.Interfaces;
using KRCP_ShopFloorAPI.Application.DTOs;
using KRCP_ShopFloorAPI.Domain.Entities;
using KRCP_ShopFloorAPI.Infrastructure.Persistence;

namespace KRCP_ShopFloorAPI.Infrastructure.Persistence.Repositories;

public class ServiceOrderRepository : IServiceOrderRepository
{
    private readonly DbConnectionFactory _dbFactory;

    public ServiceOrderRepository(DbConnectionFactory dbFactory)
    {
        _dbFactory = dbFactory;
    }

    public async Task<IEnumerable<ServiceOrder>> GetAllServiceOrdersAsync()
    {
        using var connection = _dbFactory.CreateConnection();
        var sql = "SELECT ServiceOrderId, Code, Status, CurrentStage, IsAstApproved, CreatedAt FROM ServiceOrder ORDER BY CreatedAt DESC;";
        return await connection.QueryAsync<ServiceOrder>(sql);
    }

    public async Task<ServiceOrderDetailDto> GetServiceOrderByIdAsync(long serviceOrderId)
    {
        using var connection = _dbFactory.CreateConnection();
        var sql = @"
            SELECT 
                so.ServiceOrderId, 
                so.Code, 
                so.Status, 
                so.CurrentStage, 
                so.IsAstApproved,
                CAST(CASE WHEN EXISTS (
                    SELECT 1 FROM DowntimeEvent de 
                    WHERE de.ServiceOrderId = so.ServiceOrderId AND de.EndTime IS NULL
                ) THEN 1 ELSE 0 END AS BIT) AS HasActiveDowntime
            FROM ServiceOrder so
            WHERE so.ServiceOrderId = @ServiceOrderId;
        ";
        return await connection.QueryFirstOrDefaultAsync<ServiceOrderDetailDto>(sql, new { ServiceOrderId = serviceOrderId });
    }

    public async Task<DashboardKpiDto> GetDashboardKpisAsync()
    {
        using var connection = _dbFactory.CreateConnection();
        var sql = @"
            SELECT 
                (SELECT COUNT(*) FROM ServiceOrder WHERE Status = 'IN-PROCESS') AS ActiveOrders,
                (SELECT COUNT(*) FROM DowntimeEvent WHERE CAST(StartTime AS DATE) = CAST(GETDATE() AS DATE)) AS DowntimesToday,
                (SELECT COUNT(*) FROM ServiceOrder WHERE Status = 'DONE') AS DoneOrders,
                (SELECT COUNT(*) FROM ServiceOrder) AS TotalOrders
        ";
        var result = await connection.QueryFirstOrDefaultAsync(sql);
        
        int done = result?.DoneOrders ?? 0;
        int total = result?.TotalOrders ?? 0;
        string efficiency = total > 0 ? Math.Round(((decimal)done / total) * 100) + "%" : "0%";

        return new DashboardKpiDto
        {
            ActiveOrders = result?.ActiveOrders ?? 0,
            DowntimesToday = result?.DowntimesToday ?? 0,
            Efficiency = efficiency,
            CycleTime = "4.2 d" // Podemos dejar este fijo o calcularlo si el cliente lo prefiere
        };
    }

    public async Task<bool> UpdateStatusAsync(long serviceOrderId, string newStatus)
    {
        using var connection = _dbFactory.CreateConnection();
        var sql = "UPDATE ServiceOrder SET Status = @NewStatus WHERE ServiceOrderId = @ServiceOrderId;";
        try
        {
            await connection.ExecuteAsync(sql, new { ServiceOrderId = serviceOrderId, NewStatus = newStatus });
            return true;
        }
        catch (Exception)
        {
            return false;
        }
    }

    public async Task<bool> RescheduleOrderAsync(long serviceOrderId, string reasonText)
    {
        using var connection = _dbFactory.CreateConnection();
        var sqlInsert = @"
            INSERT INTO RescheduleHistory (ServiceOrderId, ReasonText, NotifiedToPlanning, CreatedAt)
            VALUES (@ServiceOrderId, @ReasonText, 0, GETDATE());
        ";
        
        try
        {
            await connection.ExecuteAsync(sqlInsert, new { ServiceOrderId = serviceOrderId, ReasonText = reasonText });
            return await UpdateStatusAsync(serviceOrderId, "TODO");
        }
        catch (Exception)
        {
            return false;
        }
    }

    public async Task<bool> StartDowntimeAsync(long serviceOrderId, int downtimeReasonId)
    {
        using var connection = _dbFactory.CreateConnection();
        var sql = @"
            INSERT INTO DowntimeEvent (ServiceOrderId, DowntimeReasonId, StartTime, EndTime)
            VALUES (@ServiceOrderId, @DowntimeReasonId, GETDATE(), NULL);
        ";
        try
        {
            await connection.ExecuteAsync(sql, new { ServiceOrderId = serviceOrderId, DowntimeReasonId = downtimeReasonId });
            return true;
        }
        catch (Exception)
        {
            return false;
        }
    }

    public async Task<bool> StopDowntimeAsync(long serviceOrderId)
    {
        using var connection = _dbFactory.CreateConnection();
        var sql = @"
            UPDATE DowntimeEvent 
            SET EndTime = GETDATE()
            WHERE ServiceOrderId = @ServiceOrderId AND EndTime IS NULL;
        ";
        try
        {
            var rowsAffected = await connection.ExecuteAsync(sql, new { ServiceOrderId = serviceOrderId });
            return rowsAffected > 0;
        }
        catch (Exception)
        {
            return false;
        }
    }

    public async Task<bool> SaveAiDiagnosticAsync(long serviceOrderId, string symptom, string suggestedDiagnosis, decimal confidenceScore)
    {
        using var connection = _dbFactory.CreateConnection();
        var sql = @"
            INSERT INTO AiDiagnosticLog (ServiceOrderId, InputSymptom, AiSuggestion, ConfidenceScore, CreatedAt)
            VALUES (@ServiceOrderId, @SymptomDescription, @SuggestedDiagnosis, @ConfidenceScore, GETDATE());
        ";
        
        try
        {
            await connection.ExecuteAsync(sql, new { 
                ServiceOrderId = serviceOrderId, 
                SymptomDescription = symptom, 
                SuggestedDiagnosis = suggestedDiagnosis, 
                ConfidenceScore = confidenceScore 
            });
            return true;
        }
        catch (Exception)
        {
            return false;
        }
    }
}
