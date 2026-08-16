using Microsoft.EntityFrameworkCore;
using VacationManager.API.Models;

namespace VacationManager.API.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Employee> Employees => Set<Employee>();
    public DbSet<User> Users => Set<User>();
    public DbSet<VacationRequest> VacationRequests => Set<VacationRequest>();
    public DbSet<VacationHistory> VacationHistories => Set<VacationHistory>();
    public DbSet<AutomationLog> AutomationLogs => Set<AutomationLog>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>()
            .HasOne(u => u.Employee)
            .WithOne(e => e.User)
            .HasForeignKey<User>(u => u.EmployeeId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<VacationRequest>()
            .HasOne(v => v.Employee)
            .WithMany(e => e.VacationRequests)
            .HasForeignKey(v => v.EmployeeId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<VacationHistory>()
            .HasOne(h => h.VacationRequest)
            .WithMany(v => v.History)
            .HasForeignKey(h => h.VacationRequestId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<VacationHistory>()
            .HasOne(h => h.User)
            .WithMany(u => u.HistoryActions)
            .HasForeignKey(h => h.UserId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
