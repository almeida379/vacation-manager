using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VacationManager.API.Services;

namespace VacationManager.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DashboardController : ControllerBase
{
    private readonly DashboardService _service;
    public DashboardController(DashboardService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> Get()
    {
        var profile = User.FindFirstValue(ClaimTypes.Role);
        var department = User.FindFirstValue("department");
        var result = await _service.GetDashboardAsync(profile, department);
        return Ok(result);
    }
}
