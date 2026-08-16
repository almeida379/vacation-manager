namespace VacationManager.API.Models;

public enum HistoryAction
{
    Created = 1,
    Approved = 2,
    Rejected = 3,
    Started = 4,       // automatic start
    Concluded = 5,     // automatic conclusion
    Cancelled = 6,
    Reactivated = 7
}

public class VacationHistory
{
    public int Id { get; set; }
    public int VacationRequestId { get; set; }
    public VacationRequest VacationRequest { get; set; } = null!;

    public HistoryAction Action { get; set; }
    public int? UserId { get; set; }
    public User? User { get; set; }
    public string? UserName { get; set; } // snapshot of name at time of action
    public string? Observation { get; set; }
    public DateTime OccurredAt { get; set; } = DateTime.UtcNow;
}
