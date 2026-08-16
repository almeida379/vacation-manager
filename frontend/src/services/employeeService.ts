import api from './api';
import type { Employee, EmployeeDetail } from '../types';

export const employeeService = {
  async getAll(params?: { search?: string; department?: string; status?: number }) {
    const res = await api.get<Employee[]>('/employees', { params });
    return res.data;
  },

  async getById(id: number) {
    const res = await api.get<EmployeeDetail>(`/employees/${id}`);
    return res.data;
  },

  async getDepartments() {
    const res = await api.get<string[]>('/employees/departments');
    return res.data;
  },

  async create(data: {
    name: string; badge: string; email: string;
    role: string; department: string; admissionDate: string;
  }) {
    const res = await api.post<Employee>('/employees', data);
    return res.data;
  },

  async update(id: number, data: {
    name: string; badge: string; email: string;
    role: string; department: string; admissionDate: string; status: number;
  }) {
    const res = await api.put<Employee>(`/employees/${id}`, data);
    return res.data;
  },

  async deactivate(id: number) {
    await api.delete(`/employees/${id}`);
  },
};
