using Microsoft.PowerPlatform.Dataverse.Client;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddCors(options =>
{
    options.AddPolicy("PowerAppsPolicy", policy =>
    {
        policy
            .WithOrigins("https://org3da143fd.crm.dynamics.com")
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

var configuration = builder.Configuration;

builder.Services.AddSingleton<ServiceClient>(_ =>
{
    var url = configuration["Dataverse:Url"];
    var tenantId = configuration["Dataverse:TenantId"];
    var clientId = configuration["Dataverse:ClientId"];
    var clientSecret = configuration["Dataverse:ClientSecret"];

    if (string.IsNullOrWhiteSpace(url) ||
        string.IsNullOrWhiteSpace(tenantId) ||
        string.IsNullOrWhiteSpace(clientId) ||
        string.IsNullOrWhiteSpace(clientSecret))
    {
        throw new InvalidOperationException(
            "Dataverse configuration is incomplete.");
    }

    var connectionString =
        $"AuthType=ClientSecret;" +
        $"Url={url};" +
        $"ClientId={clientId};" +
        $"ClientSecret={clientSecret};" +
        $"TenantId={tenantId};";

    var client = new ServiceClient(connectionString);

    if (!client.IsReady)
    {
        var error = client.LastError;
        client.Dispose();

        throw new InvalidOperationException(
            $"Dataverse connection failed: {error}");
    }

    return client;
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// CORS must run before HTTPS redirection so browser preflight requests are
// answered with CORS headers instead of being redirected by the local API.
app.UseCors("PowerAppsPolicy");

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();
