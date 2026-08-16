using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VacationManager.API.BackgroundJobs;

namespace VacationManager.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class AutomationController : ControllerBase
{
    private readonly VacationAutomationJob _job;
    public AutomationController(VacationAutomationJob job) => _job = job;

    [HttpPost("run")]
    public async Task<IActionResult> Run()
    {
        await _job.RunAsync();
        return Ok(new { message = "Rotina automática executada com sucesso." });
    }
}
