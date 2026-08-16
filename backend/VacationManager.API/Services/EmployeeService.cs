using Microsoft.EntityFrameworkCore;
using VacationManager.API.Data;
using VacationManager.API.DTOs;
using VacationManager.API.Models;

namespace VacationManager.API.Services;

public class EmployeeService
{
    private readonly AppDbContext _db;

    public EmployeeService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<List<EmployeeDto>> GetAllAsync(string? search, string? department, int? status)
    {
        var query = _db.Employees.AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(e => e.Name.Contains(search) || e.Badge.Contains(search) || e.Email.Contains(search));

        if (!string.IsNullOrWhiteSpace(department))
            query = query.Where(e => e.Department == department);

        if (status.HasValue)
            query = query.Where(e => (int)e.Status == status.Value);

        var employees = await query.OrderBy(e => e.Name).ToListAsync();
        return employees.Select(MapToDto).ToList();
    }

    public async Task<EmployeeDetailDto?> GetByIdAsync(int id)
    {
        var emp = await _db.Employees
            .Include(e => e.VacationRequests.OrderByDescending(v => v.CreatedAt))
            .FirstOrDefaultAsync(e => e.Id == id);

        if (emp == null) return null;

        var vacationDtos = emp.VacationRequests.Select(v => MapVacationToDto(v, emp)).ToList();

        return new EmployeeDetailDto(
            emp.Id, emp.Name, emp.Badge, emp.Email, emp.Role, emp.Department,
            emp.AdmissionDate, emp.Status.ToString(), (int)emp.Status, emp.CreatedAt,
            vacationDtos
        );
    }

    public async Task<EmployeeDto> CreateAsync(CreateEmployeeRequest req)
    {
        var emp = new Employee
        {
            Name = req.Name,
            Badge = req.Badge,
            Email = req.Email,
            Role = req.Role,
            Department = req.Department,
            AdmissionDate = req.AdmissionDate,
            Status = EmployeeStatus.Active
        };
        _db.Employees.Add(emp);
        await _db.SaveChangesAsync();
        return MapToDto(emp);
    }

    public async Task<EmployeeDto?> UpdateAsync(int id, UpdateEmployeeRequest req)
    {
        var emp = await _db.Employees.FindAsync(id);
        if (emp == null) return null;

        emp.Name = req.Name;
        emp.Badge = req.Badge;
        emp.Email = req.Email;
        emp.Role = req.Role;
        emp.Department = req.Department;
        emp.AdmissionDate = req.AdmissionDate;
        emp.Status = (EmployeeStatus)req.Status;

        await _db.SaveChangesAsync();
        return MapToDto(emp);
    }

    public async Task<bool> DeactivateAsync(int id)
    {
        var emp = await _db.Employees.FindAsync(id);
        if (emp == null) return false;

        emp.Status = EmployeeStatus.Inactive;
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<List<string>> GetDepartmentsAsync()
    {
        return await _db.Employees.Select(e => e.Department).Distinct().OrderBy(d => d).ToListAsync();
    }

    private static EmployeeDto MapToDto(Employee e) => new(
        e.Id, e.Name, e.Badge, e.Email, e.Role, e.Department,
        e.AdmissionDate, e.Status.ToString(), (int)e.Status, e.CreatedAt
    );

    private static VacationRequestDto MapVacationToDto(VacationRequest v, Employee emp)
    {
        int? daysRemaining = null;
        if (v.Status == VacationStatus.InProgress)
        {
            var remaining = (v.EndDate - DateTime.UtcNow.Date).Days;
            daysRemaining = remaining > 0 ? remaining : 0;
        }
        return new VacationRequestDto(
            v.Id, emp.Id, emp.Name, emp.Department, emp.Role,
            v.StartDate, v.EndDate, v.TotalDays,
            v.Status.ToString(), (int)v.Status,
            v.Observation, v.ManagerObservation, v.CreatedAt, daysRemaining
        );
    }
}
