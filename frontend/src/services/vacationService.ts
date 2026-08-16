import api from './api';
import type { VacationRequest, VacationRequestDetail } from '../types';

export const vacationService = {
  async getAll(params?: { department?: string; status?: number; employeeId?: number }) {
    const res = await api.get<VacationRequest[]>('/vacations', { params });
    return res.data;
  },

  async getById(id: number) {
    const res = await api.get<VacationRequestDetail>(`/vacations/${id}`);
    return res.data;
  },

  async create(data: { startDate: string; endDate: string; observation?: string }) {
    const res = await api.post<VacationRequest>('/vacations', data);
    return res.data;
  },

  async createForEmployee(employeeId: number, data: { startDate: string; endDate: string; observation?: string }) {
    const res = await api.post<VacationRequest>(`/vacations/for-employee/${employeeId}`, data);
    return res.data;
  },

  async approve(id: number, observation?: string) {
    await api.put(`/vacations/${id}/approve`, { observation });
  },

  async reject(id: number, observation?: string) {
    await api.put(`/vacations/${id}/reject`, { observation });
  },

  async cancel(id: number) {
    await api.put(`/vacations/${id}/cancel`);
  },
};
