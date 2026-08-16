using Microsoft.EntityFrameworkCore;
using VacationManager.API.Data;
using VacationManager.API.Models;

namespace VacationManager.API.BackgroundJobs;

/// <summary>
/// Daily hosted service that auto-starts and auto-ends vacation periods.
/// </summary>
public class VacationAutomationJob : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<VacationAutomationJob> _logger;

    public VacationAutomationJob(IServiceScopeFactory scopeFactory, ILogger<VacationAutomationJob> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("VacationAutomationJob started.");

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await RunAsync();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error in VacationAutomationJob.");
            }

            // Wait until next midnight UTC
            var now = DateTime.UtcNow;
            var nextRun = now.Date.AddDays(1);
            var delay = nextRun - now;
            _logger.LogInformation("Next automation run at {NextRun}", nextRun);
            await Task.Delay(delay, stoppingToken);
        }
    }

    public async Task RunAsync()
    {
        using var scope = _scopeFactory.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        var today = DateTime.UtcNow.Date;
        int started = 0, ended = 0;
        var notes = new List<string>();

        // ── Start vacations ───────────────────────────────────────────────────
        var toStart = await db.VacationRequests
            .Include(v => v.Employee)
            .Where(v => v.Status == VacationStatus.Approved && v.StartDate <= today)
            .ToListAsync();

        foreach (var v in toStart)
        {
            v.Status = VacationStatus.InProgress;
            v.UpdatedAt = DateTime.UtcNow;

            // Save status before vacation (item 9)
            v.Employee.StatusBeforeVacation = v.Employee.Status;
            v.Employee.Status = EmployeeStatus.OnVacation;

            db.VacationHistories.Add(new VacationHistory
            {
                VacationRequestId = v.Id,
                Action = HistoryAction.Started,
                UserName = "Sistema Automático",
                Observation = $"Férias iniciadas automaticamente em {today:dd/MM/yyyy}.",
                OccurredAt = DateTime.UtcNow
            });
            started++;
            notes.Add($"Iniciou férias: {v.Employee.Name} (#{v.Id})");
            _logger.LogInformation("Vacation started for employee {Name}, request #{Id}", v.Employee.Name, v.Id);
        }

        // ── End vacations ─────────────────────────────────────────────────────
        var toEnd = await db.VacationRequests
            .Include(v => v.Employee)
            .Where(v => v.Status == VacationStatus.InProgress && v.EndDate <= today)
            .ToListAsync();

        foreach (var v in toEnd)
        {
            v.Status = VacationStatus.Concluded;
            v.UpdatedAt = DateTime.UtcNow;

            // Item 9: only reactivate if employee was Active before vacation
            var prevStatus = v.Employee.StatusBeforeVacation ?? EmployeeStatus.Active;
            v.Employee.Status = prevStatus;
            v.Employee.StatusBeforeVacation = null;

            db.VacationHistories.Add(new VacationHistory
            {
                VacationRequestId = v.Id,
                Action = HistoryAction.Concluded,
                UserName = "Sistema Automático",
                Observation = $"Férias concluídas automaticamente em {today:dd/MM/yyyy}. Funcionário reativado com status: {prevStatus}.",
                OccurredAt = DateTime.UtcNow
            });
            ended++;
            notes.Add($"Concluiu férias: {v.Employee.Name} (#{v.Id})");
            _logger.LogInformation("Vacation ended for employee {Name}, request #{Id}", v.Employee.Name, v.Id);
        }

        if (started > 0 || ended > 0)
        {
            await db.SaveChangesAsync();
        }

        db.AutomationLogs.Add(new AutomationLog
        {
            ExecutedAt = DateTime.UtcNow,
            VacationsStarted = started,
            VacationsEnded = ended,
            Notes = string.Join("; ", notes)
        });
        await db.SaveChangesAsync();

        _logger.LogInformation("Automation complete. Started: {Started}, Ended: {Ended}", started, ended);
    }
}
