using Microsoft.EntityFrameworkCore;
using VacationManager.API.Models;

namespace VacationManager.API.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext db)
    {
        await db.Database.MigrateAsync();

        if (await db.Users.AnyAsync()) return;

        // ── Employees ──────────────────────────────────────────────────────────
        var emp1 = new Employee { Name = "Carlos Silva", Badge = "EMP001", Email = "carlos@empresa.com", Role = "Desenvolvedor", Department = "TI", AdmissionDate = new DateTime(2020, 3, 15), Status = EmployeeStatus.Active };
        var emp2 = new Employee { Name = "Ana Souza", Badge = "EMP002", Email = "ana@empresa.com", Role = "Analista", Department = "TI", AdmissionDate = new DateTime(2019, 7, 1), Status = EmployeeStatus.Active };
        var emp3 = new Employee { Name = "Pedro Costa", Badge = "EMP003", Email = "pedro@empresa.com", Role = "Coordenador", Department = "RH", AdmissionDate = new DateTime(2018, 1, 10), Status = EmployeeStatus.Active };
        var emp4 = new Employee { Name = "Lucia Ferreira", Badge = "EMP004", Email = "lucia@empresa.com", Role = "Assistente", Department = "RH", AdmissionDate = new DateTime(2021, 5, 20), Status = EmployeeStatus.Active };
        var emp5 = new Employee { Name = "Roberto Lima", Badge = "EMP005", Email = "roberto@empresa.com", Role = "Gerente de TI", Department = "TI", AdmissionDate = new DateTime(2017, 9, 3), Status = EmployeeStatus.Active };

        db.Employees.AddRange(emp1, emp2, emp3, emp4, emp5);
        await db.SaveChangesAsync();

        // ── Users ──────────────────────────────────────────────────────────────
        var adminUser = new User
        {
            Email = "admin@empresa.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
            Profile = UserProfile.Admin
        };
        var managerUser = new User
        {
            Email = "gestor@empresa.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Gestor@123"),
            Profile = UserProfile.Manager,
            Department = "TI",
            EmployeeId = emp5.Id
        };
        var employeeUser = new User
        {
            Email = "funcionario@empresa.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Func@123"),
            Profile = UserProfile.Employee,
            EmployeeId = emp1.Id
        };

        db.Users.AddRange(adminUser, managerUser, employeeUser);
        await db.SaveChangesAsync();

        // ── Sample Vacation Requests ───────────────────────────────────────────
        var today = DateTime.UtcNow.Date;

        var req1 = new VacationRequest
        {
            EmployeeId = emp2.Id,
            StartDate = today.AddDays(5),
            EndDate = today.AddDays(19),
            TotalDays = 15,
            Status = VacationStatus.Approved,
            Observation = "Viagem de família",
            CreatedAt = today.AddDays(-3)
        };
        var req2 = new VacationRequest
        {
            EmployeeId = emp4.Id,
            StartDate = today.AddDays(10),
            EndDate = today.AddDays(24),
            TotalDays = 15,
            Status = VacationStatus.Pending,
            Observation = "Descanso",
            CreatedAt = today.AddDays(-1)
        };
        var req3 = new VacationRequest
        {
            EmployeeId = emp1.Id,
            StartDate = today.AddDays(-30),
            EndDate = today.AddDays(-16),
            TotalDays = 15,
            Status = VacationStatus.Concluded,
            CreatedAt = today.AddDays(-35)
        };

        db.VacationRequests.AddRange(req1, req2, req3);
        await db.SaveChangesAsync();

        // ── History for sample requests ────────────────────────────────────────
        db.VacationHistories.AddRange(
            new VacationHistory { VacationRequestId = req1.Id, Action = HistoryAction.Created, UserId = employeeUser.Id, UserName = "Funcionário Demo", OccurredAt = today.AddDays(-3) },
            new VacationHistory { VacationRequestId = req1.Id, Action = HistoryAction.Approved, UserId = managerUser.Id, UserName = "Roberto Lima", Observation = "Aprovado. Boas férias!", OccurredAt = today.AddDays(-2) },

            new VacationHistory { VacationRequestId = req2.Id, Action = HistoryAction.Created, UserId = null, UserName = "Lucia Ferreira", OccurredAt = today.AddDays(-1) },

            new VacationHistory { VacationRequestId = req3.Id, Action = HistoryAction.Created, UserId = employeeUser.Id, UserName = "Carlos Silva", OccurredAt = today.AddDays(-35) },
            new VacationHistory { VacationRequestId = req3.Id, Action = HistoryAction.Approved, UserId = managerUser.Id, UserName = "Roberto Lima", OccurredAt = today.AddDays(-34) },
            new VacationHistory { VacationRequestId = req3.Id, Action = HistoryAction.Started, UserName = "Sistema Automático", OccurredAt = today.AddDays(-30) },
            new VacationHistory { VacationRequestId = req3.Id, Action = HistoryAction.Concluded, UserName = "Sistema Automático", OccurredAt = today.AddDays(-16) }
        );
        await db.SaveChangesAsync();
    }
}
