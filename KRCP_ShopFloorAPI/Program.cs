using KRCP_ShopFloorAPI.Infrastructure.Persistence;
using KRCP_ShopFloorAPI.Application.Interfaces;
using KRCP_ShopFloorAPI.Application.Services;
using KRCP_ShopFloorAPI.Infrastructure.Persistence.Repositories;
using DotNetEnv;

Env.Load();
var builder = WebApplication.CreateBuilder(args);

// --- SERVICIOS BASE ---
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend",
        policy =>
        {
            policy.WithOrigins("http://localhost:5173", "http://localhost:3000")
                  .AllowAnyHeader()
                  .AllowAnyMethod();
        });
});

// --- INYECCION DE DEPENDENCIAS ---

builder.Services.AddSingleton<DbConnectionFactory>();
builder.Services.AddScoped<IServiceOrderRepository, ServiceOrderRepository>();
builder.Services.AddScoped<IServiceOrderService, ServiceOrderService>();
builder.Services.AddScoped<IAiRepository, AiRepository>();
builder.Services.AddScoped<IAiService, AiService>();
builder.Services.AddScoped<IEmailService, EmailService>();

var app = builder.Build();

// --- CONFIGURACION DEL PIPELINE (Middleware) ---
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "KRCP Shop Floor API v1");
        c.RoutePrefix = "swagger";
    });
}

app.UseCors("AllowFrontend");
app.UseAuthorization();
app.MapControllers();

app.Run();
