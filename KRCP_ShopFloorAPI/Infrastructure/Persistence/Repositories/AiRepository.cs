using System.Data;
using Dapper;
using KRCP_ShopFloorAPI.Application.Interfaces;
using KRCP_ShopFloorAPI.Infrastructure.Persistence;

namespace KRCP_ShopFloorAPI.Infrastructure.Persistence.Repositories;

public class AiRepository : IAiRepository
{
    private readonly DbConnectionFactory _dbFactory;

    public AiRepository(DbConnectionFactory dbFactory)
    {
        _dbFactory = dbFactory;
    }

    public async Task<bool> SaveDiagnosticLogAsync(long serviceOrderId, string symptom, string suggestion, double score)
    {
        using var connection = _dbFactory.CreateConnection();
        var parameters = new DynamicParameters();
        parameters.Add("@ServiceOrderId", serviceOrderId);
        parameters.Add("@InputSymptom", symptom);
        parameters.Add("@AiSuggestion", suggestion);
        parameters.Add("@ConfidenceScore", (decimal)score);

        var result = await connection.ExecuteAsync(
            "SaveAiDiagnostic_SP",
            parameters,
            commandType: CommandType.StoredProcedure
        );
        return result > 0;
    }
}