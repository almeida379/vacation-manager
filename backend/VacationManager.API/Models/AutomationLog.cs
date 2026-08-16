namespace VacationManager.API.Models;

public class AutomationLog
{
    public int Id { get; set; }
    public DateTime ExecutedAt { get; set; } = DateTime.UtcNow;
    public int VacationsStarted { get; set; }
    public int VacationsEnded { get; set; }
    public string? Notes { get; set; }
}
