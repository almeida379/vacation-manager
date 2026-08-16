using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VacationManager.API.DTOs;
using VacationManager.API.Services;

namespace VacationManager.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class VacationsController : ControllerBase
{
    private readonly VacationService _service;
    public VacationsController(VacationService service) => _service = service;

    private int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private string UserName => User.FindFirstValue(ClaimTypes.Email) ?? "Usuário";
    private string UserProfile => User.FindFirstValue(ClaimTypes.Role) ?? "Employee";
    private string? UserDepartment => User.FindFirstValue("department");
    private int? UserEmployeeId
    {
        get
        {
            var val = User.FindFirstValue("employeeId");
            return string.IsNullOrEmpty(val) ? null : int.Parse(val);
        }
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] string? department,
        [FromQuery] int? status,
        [FromQuery] int? employeeId)
    {
        var result = await _service.GetAllAsync(department, status, employeeId, UserProfile, UserDepartment);
        return Ok(result);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var result = await _service.GetByIdAsync(id);
        if (result == null) return NotFound();
        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateVacationRequest req)
    {
        var empId = UserEmployeeId;
        if (empId == null && UserProfile == "Employee")
            return BadRequest(new { message = "Funcionário não vinculado a este usuário." });

        // Admins/Managers can create for any employee via query param
        var targetEmpId = UserProfile == "Employee" ? empId!.Value : empId!.Value;
        var (result, error) = await _service.CreateAsync(targetEmpId, req, UserId, UserName);
        if (error != null) return BadRequest(new { message = error });
        return CreatedAtAction(nameof(GetById), new { id = result!.Id }, result);
    }

    [HttpPost("for-employee/{employeeId:int}")]
    [Authorize(Roles = "Admin,Manager")]
    public async Task<IActionResult> CreateForEmployee(int employeeId, [FromBody] CreateVacationRequest req)
    {
        var (result, error) = await _service.CreateAsync(employeeId, req, UserId, UserName);
        if (error != null) return BadRequest(new { message = error });
        return CreatedAtAction(nameof(GetById), new { id = result!.Id }, result);
    }

    [HttpPut("{id:int}/approve")]
    [Authorize(Roles = "Admin,Manager")]
    public async Task<IActionResult> Approve(int id, [FromBody] ApproveRejectRequest req)
    {
        var (ok, error) = await _service.ApproveAsync(id, req.Observation, UserId, UserName);
        if (!ok) return BadRequest(new { message = error });
        return Ok(new { message = "Solicitação aprovada." });
    }

    [HttpPut("{id:int}/reject")]
    [Authorize(Roles = "Admin,Manager")]
    public async Task<IActionResult> Reject(int id, [FromBody] ApproveRejectRequest req)
    {
        var (ok, error) = await _service.RejectAsync(id, req.Observation, UserId, UserName);
        if (!ok) return BadRequest(new { message = error });
        return Ok(new { message = "Solicitação rejeitada." });
    }

    [HttpPut("{id:int}/cancel")]
    public async Task<IActionResult> Cancel(int id)
    {
        var (ok, error) = await _service.CancelAsync(id, UserId, UserName, UserProfile, UserEmployeeId);
        if (!ok) return BadRequest(new { message = error });
        return Ok(new { message = "Solicitação cancelada." });
    }
}
