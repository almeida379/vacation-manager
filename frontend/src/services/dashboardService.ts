import api from './api';
import type { Dashboard } from '../types';

export const dashboardService = {
  async get() {
    const res = await api.get<Dashboard>('/dashboard');
    return res.data;
  },
};
