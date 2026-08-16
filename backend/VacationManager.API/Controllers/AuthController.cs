using Microsoft.AspNetCore.Mvc;
using VacationManager.API.DTOs;
using VacationManager.API.Services;

namespace VacationManager.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AuthService _auth;
    public AuthController(AuthService auth) => _auth = auth;

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        var result = await _auth.LoginAsync(request);
        if (result == null) return Unauthorized(new { message = "E-mail ou senha inválidos." });
        return Ok(result);
    }
}
