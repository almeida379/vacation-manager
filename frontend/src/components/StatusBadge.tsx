import type { VacationRequest } from '../types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const STATUS_LABELS: Record<string, string> = {
  Active: 'Ativo',
  OnVacation: 'Em Férias',
  Inactive: 'Inativo',
  Pending: 'Pendente',
  Approved: 'Aprovada',
  InProgress: 'Em Andamento',
  Concluded: 'Concluída',
  Rejected: 'Rejeitada',
  Cancelled: 'Cancelada',
};

export function StatusBadge({ status }: { status: string }) {
  const label = STATUS_LABELS[status] ?? status;
  const cls = status.toLowerCase().replace(' ', '');
  return (
    <span className={`badge ${cls}`}>
      <span className="badge-dot" />
      {label}
    </span>
  );
}

export function formatDate(date: string) {
  try {
    return format(new Date(date), 'dd/MM/yyyy', { locale: ptBR });
  } catch {
    return date;
  }
}

export function formatDateLong(date: string) {
  try {
    return format(new Date(date), "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
  } catch {
    return date;
  }
}
