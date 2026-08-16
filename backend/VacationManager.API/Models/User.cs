namespace VacationManager.API.Models;

public enum UserProfile
{
    Admin = 1,
    Manager = 2,
    Employee = 3
}

public class User
{
    public int Id { get; set; }
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public UserProfile Profile { get; set; }
    public string? Department { get; set; } // for managers: which department they manage

    public int? EmployeeId { get; set; }
    public Employee? Employee { get; set; }

    public ICollection<VacationHistory> HistoryActions { get; set; } = new List<VacationHistory>();
}
