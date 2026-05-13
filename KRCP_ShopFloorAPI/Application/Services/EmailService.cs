using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Configuration;
using KRCP_ShopFloorAPI.Application.Interfaces;

namespace KRCP_ShopFloorAPI.Application.Services;

public class EmailService : IEmailService
{
    public EmailService()
    {
    }

    public async Task<bool> SendRescheduleEmailAsync(string orderCode, string reason)
    {
        var apiKey = Environment.GetEnvironmentVariable("RESEND_API_KEY");
        if (string.IsNullOrEmpty(apiKey)) return false;

        using var client = new HttpClient();
        client.DefaultRequestHeaders.Add("Authorization", "Bearer " + apiKey);

        var payload = new
        {
            from = "onboarding@resend.dev",
            to = "leovc143@gmail.com", // Replace with your actual email or parameterize
            subject = "ALERTA: Orden de Servicio Reprogramada",
            html = $"<strong>La orden {orderCode} ha sido reprogramada.</strong><p>Motivo: {reason}</p>"
        };

        var content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json");
        
        try 
        {
            var response = await client.PostAsync("https://api.resend.com/emails", content);
            return response.IsSuccessStatusCode;
        }
        catch (Exception ex)
        {
            Console.WriteLine("Error enviando correo: " + ex.Message);
            return false;
        }
    }
}
