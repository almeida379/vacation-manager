export type UserProfile = 'Admin' | 'Manager' | 'Employee';

export interface AuthUser {
  token: string;
  email: string;
  profile: UserProfile;
  userId: number;
  employeeId: number | null;
  employeeName: string | null;
  department: string | null;
}

export interface Employee {
  id: number;
  name: string;
  badge: string;
  email: string;
  role: string;
  department: string;
  admissionDate: string;
  status: string;
  statusId: number;
  createdAt: string;
}

export interface EmployeeDetail extends Employee {
  vacationRequests: VacationRequest[];
}

export interface VacationRequest {
  id: number;
  employeeId: number;
  employeeName: string;
  employeeDepartment: string;
  employeeRole: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  status: string;
  statusId: number;
  observation: string | null;
  managerObservation: string | null;
  createdAt: string;
  daysRemaining: number | null;
}

export interface VacationHistory {
  id: number;
  action: string;
  actionId: number;
  userName: string | null;
  observation: string | null;
  occurredAt: string;
}

export interface VacationRequestDetail extends VacationRequest {
  history: VacationHistory[];
}

export interface Dashboard {
  totalActiveEmployees: number;
  employeesOnVacation: number;
  pendingRequests: number;
  vacationsStartingIn30Days: number;
  employeesReturningIn7Days: number;
  upcomingVacations: VacationRequest[];
  pendingVacations: VacationRequest[];
  inProgressVacations: VacationRequest[];
}
