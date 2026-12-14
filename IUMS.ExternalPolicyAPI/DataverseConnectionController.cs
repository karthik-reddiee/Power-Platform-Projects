using Microsoft.AspNetCore.Mvc;
using Microsoft.PowerPlatform.Dataverse.Client;
using Microsoft.Crm.Sdk.Messages;
namespace IUMS.ExternalPolicyAPI.Controllers
{
[ApiController]
[Route("api/[controller]")]public class DataverseConnectionController : ControllerBase
{
private readonly ServiceClient _dataverseClient;

    public DataverseConnectionController(ServiceClient dataverseClient)
    {
        _dataverseClient = dataverseClient;
    }
    [HttpGet("test")]
    public IActionResult TestConnection()
    {
        try
        {
            var response = (WhoAmIResponse)_dataverseClient.Execute(
                new WhoAmIRequest());
            return Ok(new
            {
                Message = "Successfully connected to Dataverse!",
                IsConnected = _dataverseClient.IsReady,
                UserId = response.UserId,
                OrganizationId = response.OrganizationId
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new
            {
                Message = "Dataverse connection test failed.",
                Error = ex.Message
            });
        }
    }
}

}