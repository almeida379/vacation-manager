using Microsoft.EntityFrameworkCore;
using VacationManager.API.Data;
using VacationManager.API.DTOs;
using VacationManager.API.Models;

namespace VacationManager.API.Services;

public class DashboardService
{
    private readonly AppDbContext _db;

    public DashboardService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<DashboardDto> GetDashboardAsync(string? userProfile, string? userDepartment)
    {
        var today = DateTime.UtcNow.Date;
        var in30Days = today.AddDays(30);
        var in7Days = today.AddDays(7);

        var empQuery = _db.Employees.AsQueryable();
        var vacQuery = _db.VacationRequests.Include(v => v.Employee).AsQueryable();

        if (userProfile == "Manager" && !string.IsNullOrEmpty(userDepartment))
        {
            empQuery = empQuery.Where(e => e.Department == userDepartment);
            vacQuery = vacQuery.Where(v => v.Employee.Department == userDepartment);
        }

        var totalActive = await empQuery.CountAsync(e => e.Status == EmployeeStatus.Active);
        var onVacation = await empQuery.CountAsync(e => e.Status == EmployeeStatus.OnVacation);
        var pending = await vacQuery.CountAsync(v => v.Status == VacationStatus.Pending);
        var starting30 = await vacQuery.CountAsync(v =>
            v.Status == VacationStatus.Approved &&
            v.StartDate >= today && v.StartDate <= in30Days);
        var returning7 = await vacQuery.CountAsync(v =>
            v.Status == VacationStatus.InProgress &&
            v.EndDate >= today && v.EndDate <= in7Days);

        var upcoming = await vacQuery
            .Where(v => v.Status == VacationStatus.Approved && v.StartDate >= today && v.StartDate <= in30Days)
            .OrderBy(v => v.StartDate)
            .Take(10)
            .ToListAsync();

        var pendingList = await vacQuery
            .Where(v => v.Status == VacationStatus.Pending)
            .OrderBy(v => v.CreatedAt)
            .Take(10)
            .ToListAsync();

        var inProgress = await vacQuery
            .Where(v => v.Status == VacationStatus.InProgress)
            .OrderBy(v => v.EndDate)
            .Take(10)
            .ToListAsync();

        return new DashboardDto(
            totalActive, onVacation, pending, starting30, returning7,
            upcoming.Select(MapToDto).ToList(),
            pendingList.Select(MapToDto).ToList(),
            inProgress.Select(MapToDto).ToList()
        );
    }

    private static VacationRequestDto MapToDto(VacationRequest v)
    {
        int? daysRemaining = null;
        if (v.Status == VacationStatus.InProgress)
        {
            var remaining = (v.EndDate - DateTime.UtcNow.Date).Days;
            daysRemaining = remaining > 0 ? remaining : 0;
        }
        return new VacationRequestDto(
            v.Id, v.EmployeeId, v.Employee?.Name ?? "", v.Employee?.Department ?? "", v.Employee?.Role ?? "",
            v.StartDate, v.EndDate, v.TotalDays, v.Status.ToString(), (int)v.Status,
            v.Observation, v.ManagerObservation, v.CreatedAt, daysRemaining
        );
    }
}
