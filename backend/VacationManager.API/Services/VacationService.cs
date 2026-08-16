using Microsoft.EntityFrameworkCore;
using VacationManager.API.Data;
using VacationManager.API.DTOs;
using VacationManager.API.Models;

namespace VacationManager.API.Services;

public class VacationService
{
    private readonly AppDbContext _db;

    public VacationService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<List<VacationRequestDto>> GetAllAsync(
        string? department, int? status, int? employeeId, string? userProfile, string? userDepartment)
    {
        var query = _db.VacationRequests
            .Include(v => v.Employee)
            .AsQueryable();

        // Managers only see their department
        if (userProfile == "Manager" && !string.IsNullOrEmpty(userDepartment))
            query = query.Where(v => v.Employee.Department == userDepartment);

        if (!string.IsNullOrWhiteSpace(department))
            query = query.Where(v => v.Employee.Department == department);

        if (status.HasValue)
            query = query.Where(v => (int)v.Status == status.Value);

        if (employeeId.HasValue)
            query = query.Where(v => v.EmployeeId == employeeId.Value);

        var list = await query.OrderByDescending(v => v.CreatedAt).ToListAsync();
        return list.Select(MapToDto).ToList();
    }

    public async Task<VacationRequestDetailDto?> GetByIdAsync(int id)
    {
        var v = await _db.VacationRequests
            .Include(v => v.Employee)
            .Include(v => v.History.OrderBy(h => h.OccurredAt))
            .FirstOrDefaultAsync(v => v.Id == id);

        if (v == null) return null;

        return new VacationRequestDetailDto(
            v.Id, v.Employee.Id, v.Employee.Name, v.Employee.Department, v.Employee.Role,
            v.StartDate, v.EndDate, v.TotalDays,
            v.Status.ToString(), (int)v.Status,
            v.Observation, v.ManagerObservation, v.CreatedAt,
            CalcDaysRemaining(v),
            v.History.Select(h => new VacationHistoryDto(
                h.Id, h.Action.ToString(), (int)h.Action,
                h.UserName, h.Observation, h.OccurredAt
            )).ToList()
        );
    }

    public async Task<(VacationRequestDto? result, string? error)> CreateAsync(
        int employeeId, CreateVacationRequest req, int actingUserId, string actingUserName)
    {
        if (req.StartDate >= req.EndDate)
            return (null, "Data final deve ser posterior à data inicial.");

        if (req.StartDate.Date < DateTime.UtcNow.Date)
            return (null, "Data inicial não pode ser no passado.");

        // Overlap check
        var hasOverlap = await _db.VacationRequests.AnyAsync(v =>
            v.EmployeeId == employeeId &&
            v.Status != VacationStatus.Rejected &&
            v.Status != VacationStatus.Cancelled &&
            v.StartDate < req.EndDate &&
            v.EndDate > req.StartDate);

        if (hasOverlap)
            return (null, "Existe sobreposição com outro período de férias.");

        var emp = await _db.Employees.FindAsync(employeeId);
        if (emp == null) return (null, "Funcionário não encontrado.");

        var totalDays = (req.EndDate - req.StartDate).Days;

        var vacation = new VacationRequest
        {
            EmployeeId = employeeId,
            StartDate = req.StartDate.Date,
            EndDate = req.EndDate.Date,
            TotalDays = totalDays,
            Status = VacationStatus.Pending,
            Observation = req.Observation
        };
        _db.VacationRequests.Add(vacation);
        await _db.SaveChangesAsync();

        _db.VacationHistories.Add(new VacationHistory
        {
            VacationRequestId = vacation.Id,
            Action = HistoryAction.Created,
            UserId = actingUserId,
            UserName = actingUserName,
            OccurredAt = DateTime.UtcNow
        });
        await _db.SaveChangesAsync();

        vacation.Employee = emp;
        return (MapToDto(vacation), null);
    }

    public async Task<(bool success, string? error)> ApproveAsync(
        int id, string? observation, int actingUserId, string actingUserName)
    {
        var v = await _db.VacationRequests.FindAsync(id);
        if (v == null) return (false, "Solicitação não encontrada.");
        if (v.Status != VacationStatus.Pending) return (false, "Somente solicitações pendentes podem ser aprovadas.");

        v.Status = VacationStatus.Approved;
        v.ManagerObservation = observation;
        v.UpdatedAt = DateTime.UtcNow;

        _db.VacationHistories.Add(new VacationHistory
        {
            VacationRequestId = id,
            Action = HistoryAction.Approved,
            UserId = actingUserId,
            UserName = actingUserName,
            Observation = observation,
            OccurredAt = DateTime.UtcNow
        });
        await _db.SaveChangesAsync();
        return (true, null);
    }

    public async Task<(bool success, string? error)> RejectAsync(
        int id, string? observation, int actingUserId, string actingUserName)
    {
        var v = await _db.VacationRequests.FindAsync(id);
        if (v == null) return (false, "Solicitação não encontrada.");
        if (v.Status != VacationStatus.Pending) return (false, "Somente solicitações pendentes podem ser rejeitadas.");

        v.Status = VacationStatus.Rejected;
        v.ManagerObservation = observation;
        v.UpdatedAt = DateTime.UtcNow;

        _db.VacationHistories.Add(new VacationHistory
        {
            VacationRequestId = id,
            Action = HistoryAction.Rejected,
            UserId = actingUserId,
            UserName = actingUserName,
            Observation = observation,
            OccurredAt = DateTime.UtcNow
        });
        await _db.SaveChangesAsync();
        return (true, null);
    }

    public async Task<(bool success, string? error)> CancelAsync(
        int id, int actingUserId, string actingUserName, string actingUserProfile, int? actingEmployeeId)
    {
        var v = await _db.VacationRequests
            .Include(v => v.Employee)
            .FirstOrDefaultAsync(v => v.Id == id);

        if (v == null) return (false, "Solicitação não encontrada.");

        var isAdminOrManager = actingUserProfile == "Admin" || actingUserProfile == "Manager";

        // Business rule: only pending can be cancelled by employee
        if (v.Status == VacationStatus.Pending)
        {
            // employees can cancel their own; admin/manager can cancel any
            if (actingUserProfile == "Employee" && actingEmployeeId != v.EmployeeId)
                return (false, "Você não tem permissão para cancelar esta solicitação.");
        }
        else if (v.Status == VacationStatus.Approved || v.Status == VacationStatus.InProgress)
        {
            if (!isAdminOrManager) return (false, "Apenas gestor ou administrador pode cancelar solicitações aprovadas ou em andamento.");
        }
        else
        {
            return (false, "Esta solicitação não pode ser cancelada.");
        }

        v.Status = VacationStatus.Cancelled;
        v.UpdatedAt = DateTime.UtcNow;

        // If vacation was InProgress, handle employee reactivation (item 10 + 9)
        if (v.Status == VacationStatus.Cancelled && v.Employee.Status == EmployeeStatus.OnVacation)
        {
            // reactivation exception logic
            var prevStatus = v.Employee.StatusBeforeVacation ?? EmployeeStatus.Active;
            v.Employee.Status = prevStatus;
            v.Employee.StatusBeforeVacation = null;
        }

        _db.VacationHistories.Add(new VacationHistory
        {
            VacationRequestId = id,
            Action = HistoryAction.Cancelled,
            UserId = actingUserId,
            UserName = actingUserName,
            OccurredAt = DateTime.UtcNow
        });
        await _db.SaveChangesAsync();
        return (true, null);
    }

    private static VacationRequestDto MapToDto(VacationRequest v) => new(
        v.Id, v.EmployeeId, v.Employee?.Name ?? "", v.Employee?.Department ?? "", v.Employee?.Role ?? "",
        v.StartDate, v.EndDate, v.TotalDays,
        v.Status.ToString(), (int)v.Status,
        v.Observation, v.ManagerObservation, v.CreatedAt,
        CalcDaysRemaining(v)
    );

    private static int? CalcDaysRemaining(VacationRequest v)
    {
        if (v.Status != VacationStatus.InProgress) return null;
        var remaining = (v.EndDate - DateTime.UtcNow.Date).Days;
        return remaining > 0 ? remaining : 0;
    }
}
