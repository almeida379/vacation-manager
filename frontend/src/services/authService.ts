import api from './api';
import type { AuthUser } from '../types';

export const authService = {
  async login(email: string, password: string): Promise<AuthUser> {
    const res = await api.post('/auth/login', { email, password });
    return res.data;
  },
};
