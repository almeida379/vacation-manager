namespace VacationManager.API.Models;

public enum VacationStatus
{
    Pending = 1,     // Pendente
    Approved = 2,    // Aprovada
    InProgress = 3,  // Em andamento
    Concluded = 4,   // Concluída
    Rejected = 5,    // Rejeitada
    Cancelled = 6    // Cancelada
}

public class VacationRequest
{
    public int Id { get; set; }
    public int EmployeeId { get; set; }
    public Employee Employee { get; set; } = null!;

    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public int TotalDays { get; set; }
    public VacationStatus Status { get; set; } = VacationStatus.Pending;
    public string? Observation { get; set; }
    public string? ManagerObservation { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<VacationHistory> History { get; set; } = new List<VacationHistory>();
}
