namespace VacationManager.API.Models;

public enum EmployeeStatus
{
    Active = 1,
    OnVacation = 2,
    Inactive = 3
}

public class Employee
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Badge { get; set; } = string.Empty;  // Matrícula
    public string Email { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;   // Cargo
    public string Department { get; set; } = string.Empty; // Setor
    public DateTime AdmissionDate { get; set; }
    public EmployeeStatus Status { get; set; } = EmployeeStatus.Active;
    public EmployeeStatus? StatusBeforeVacation { get; set; } // exception handling item 9
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<VacationRequest> VacationRequests { get; set; } = new List<VacationRequest>();
    public User? User { get; set; }
}
