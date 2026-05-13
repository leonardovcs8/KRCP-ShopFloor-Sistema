using System.Data;
using Microsoft.Data.SqlClient;

namespace KRCP_ShopFloorAPI.Infrastructure.Persistence;

public class DbConnectionFactory
{
    private readonly string _connectionString;

    public DbConnectionFactory()
    {
        _connectionString = Environment.GetEnvironmentVariable("CONNECTION_STRING")
                            ?? throw new ArgumentNullException("No se encontro la cadena de conexion en el archivo .env.");
    }

    public IDbConnection CreateConnection() => new SqlConnection(_connectionString);
}
