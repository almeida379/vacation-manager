namespace VacationManager.API.DTOs;

// ── Auth ──────────────────────────────────────────────────────────────────
public record LoginRequest(string Email, string Password);

public record LoginResponse(
    string Token,
    string Email,
    string Profile,
    int UserId,
    int? EmployeeId,
    string? EmployeeName,
    string? Department
);

// ── Employee ──────────────────────────────────────────────────────────────
public record CreateEmployeeRequest(
    string Name,
    string Badge,
    string Email,
    string Role,
    string Department,
    DateTime AdmissionDate
);

public record UpdateEmployeeRequest(
    string Name,
    string Badge,
    string Email,
    string Role,
    string Department,
    DateTime AdmissionDate,
    int Status
);

public record EmployeeDto(
    int Id,
    string Name,
    string Badge,
    string Email,
    string Role,
    string Department,
    DateTime AdmissionDate,
    string Status,
    int StatusId,
    DateTime CreatedAt
);

public record EmployeeDetailDto(
    int Id,
    string Name,
    string Badge,
    string Email,
    string Role,
    string Department,
    DateTime AdmissionDate,
    string Status,
    int StatusId,
    DateTime CreatedAt,
    List<VacationRequestDto> VacationRequests
);

// ── VacationRequest ───────────────────────────────────────────────────────
public record CreateVacationRequest(
    DateTime StartDate,
    DateTime EndDate,
    string? Observation
);

public record ApproveRejectRequest(string? Observation);

public record VacationRequestDto(
    int Id,
    int EmployeeId,
    string EmployeeName,
    string EmployeeDepartment,
    string EmployeeRole,
    DateTime StartDate,
    DateTime EndDate,
    int TotalDays,
    string Status,
    int StatusId,
    string? Observation,
    string? ManagerObservation,
    DateTime CreatedAt,
    int? DaysRemaining
);

public record VacationRequestDetailDto(
    int Id,
    int EmployeeId,
    string EmployeeName,
    string EmployeeDepartment,
    string EmployeeRole,
    DateTime StartDate,
    DateTime EndDate,
    int TotalDays,
    string Status,
    int StatusId,
    string? Observation,
    string? ManagerObservation,
    DateTime CreatedAt,
    int? DaysRemaining,
    List<VacationHistoryDto> History
);

public record VacationHistoryDto(
    int Id,
    string Action,
    int ActionId,
    string? UserName,
    string? Observation,
    DateTime OccurredAt
);

// ── Dashboard ─────────────────────────────────────────────────────────────
public record DashboardDto(
    int TotalActiveEmployees,
    int EmployeesOnVacation,
    int PendingRequests,
    int VacationsStartingIn30Days,
    int EmployeesReturningIn7Days,
    List<VacationRequestDto> UpcomingVacations,
    List<VacationRequestDto> PendingVacations,
    List<VacationRequestDto> InProgressVacations
);
