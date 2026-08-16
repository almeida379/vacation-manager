import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { vacationService } from '../services/vacationService';
import type { VacationRequestDetail } from '../types';
import { ArrowLeft, CheckCircle, XCircle, XOctagon, User, Calendar, Clock } from 'lucide-react';
import { StatusBadge, formatDate, formatDateLong } from '../components/StatusBadge';
import { useAuthStore } from '../store/authStore';

const ACTION_LABELS: Record<string, string> = {
  Created: 'Solicitação Criada',
  Approved: 'Aprovada pelo Gestor',
  Rejected: 'Rejeitada',
  Started: 'Férias Iniciadas Automaticamente',
  Concluded: 'Férias Concluídas',
  Cancelled: 'Cancelada',
  Reactivated: 'Funcionário Reativado',
};

function ActionModal({
  title, placeholder, actionLabel, actionClass, onConfirm, onClose
}: {
  title: string; placeholder: string; actionLabel: string; actionClass: string;
  onConfirm: (obs: string) => void; onClose: () => void;
}) {
  const [obs, setObs] = useState('');
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 460 }}>
        <div className="modal-header">
          <h3>{title}</h3>
          <button className="modal-close" onClick={onClose}><XCircle size={18} /></button>
        </div>
        <div className="form-group">
          <label className="form-label">Observação (opcional)</label>
          <textarea
            className="form-textarea"
            placeholder={placeholder}
            value={obs}
            onChange={e => setObs(e.target.value)}
          />
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className={`btn ${actionClass}`} onClick={() => onConfirm(obs)}>
            {actionLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function VacationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [data, setData] = useState<VacationRequestDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [action, setAction] = useState<'approve' | 'reject' | 'cancel' | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    if (!id) return;
    setLoading(true);
    vacationService.getById(parseInt(id)).then(setData).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  const handleAction = async (obs: string) => {
    if (!id || !action) return;
    setSubmitting(true);
    setError('');
    try {
      const numId = parseInt(id);
      if (action === 'approve') await vacationService.approve(numId, obs);
      else if (action === 'reject') await vacationService.reject(numId, obs);
      else if (action === 'cancel') await vacationService.cancel(numId);
      setAction(null);
      load();
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Erro ao processar ação.');
    } finally {
      setSubmitting(false);
    }
  };

  const isAdminOrManager = user?.profile === 'Admin' || user?.profile === 'Manager';
  const isEmployee = user?.profile === 'Employee';

  const canApprove = isAdminOrManager && data?.status === 'Pending';
  const canReject = isAdminOrManager && data?.status === 'Pending';
  const canCancel = data && (
    (isEmployee && data.status === 'Pending' && user?.employeeId === data.employeeId) ||
    (isAdminOrManager && ['Pending', 'Approved', 'InProgress'].includes(data.status))
  );

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (!data) return <div className="empty-state"><p>Solicitação não encontrada.</p></div>;

  return (
    <div>
      <button className="btn btn-ghost btn-sm" style={{ marginBottom: 20 }} onClick={() => navigate(-1)}>
        <ArrowLeft size={16} /> Voltar
      </button>

      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="grid-2" style={{ marginBottom: 24 }}>
        {/* Details Card */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700 }}>Solicitação #{data.id}</h2>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
                Criada em {formatDate(data.createdAt)}
              </div>
            </div>
            <StatusBadge status={data.status} />
          </div>

          <div style={{ display: 'grid', gap: 16 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '12px 14px', background: 'var(--bg-card-2)', borderRadius: 8 }}>
              <User size={16} style={{ color: 'var(--primary-light)', flexShrink: 0 }} />
              <div>
                <div style={{ fontWeight: 600 }}>{data.employeeName}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{data.employeeRole} · {data.employeeDepartment}</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div style={{ padding: '12px 14px', background: 'var(--bg-card-2)', borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>INÍCIO</div>
                <div style={{ fontWeight: 600 }}>{formatDate(data.startDate)}</div>
              </div>
              <div style={{ padding: '12px 14px', background: 'var(--bg-card-2)', borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>FIM</div>
                <div style={{ fontWeight: 600 }}>{formatDate(data.endDate)}</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div style={{ padding: '12px 14px', background: 'var(--bg-card-2)', borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>TOTAL DE DIAS</div>
                <div style={{ fontWeight: 800, fontSize: 24, color: 'var(--primary-light)' }}>{data.totalDays}</div>
              </div>
              {data.status === 'InProgress' && data.daysRemaining !== null && (
                <div style={{ padding: '12px 14px', background: 'var(--info-bg)', borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>DIAS RESTANTES</div>
                  <div style={{ fontWeight: 800, fontSize: 24, color: 'var(--info)' }}>{data.daysRemaining}</div>
                </div>
              )}
            </div>

            {data.observation && (
              <div style={{ padding: '10px 14px', background: 'var(--bg-card-2)', borderRadius: 8, borderLeft: '3px solid var(--primary)' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>OBSERVAÇÃO DO FUNCIONÁRIO</div>
                <div style={{ fontSize: 13 }}>{data.observation}</div>
              </div>
            )}

            {data.managerObservation && (
              <div style={{ padding: '10px 14px', background: 'var(--bg-card-2)', borderRadius: 8, borderLeft: '3px solid var(--success)' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>OBSERVAÇÃO DO GESTOR</div>
                <div style={{ fontSize: 13 }}>{data.managerObservation}</div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          {(canApprove || canReject || canCancel) && (
            <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border)', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {canApprove && (
                <button className="btn btn-success" onClick={() => setAction('approve')}>
                  <CheckCircle size={16} /> Aprovar
                </button>
              )}
              {canReject && (
                <button className="btn btn-danger" onClick={() => setAction('reject')}>
                  <XCircle size={16} /> Rejeitar
                </button>
              )}
              {canCancel && (
                <button className="btn btn-ghost" onClick={() => setAction('cancel')} style={{ color: 'var(--danger)' }}>
                  <XOctagon size={16} /> Cancelar Solicitação
                </button>
              )}
            </div>
          )}
        </div>

        {/* Timeline */}
        <div className="card">
          <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Clock size={18} /> Linha do Tempo
          </div>
          {data.history.length === 0 ? (
            <div className="empty-state" style={{ padding: 24 }}><p>Sem histórico registrado.</p></div>
          ) : (
            <div className="timeline">
              {data.history.map(h => {
                const cls = h.action.toLowerCase();
                return (
                  <div key={h.id} className="timeline-item">
                    <div className={`timeline-dot ${cls}`}>
                      {h.action === 'Created' && <Calendar size={16} />}
                      {h.action === 'Approved' && <CheckCircle size={16} />}
                      {h.action === 'Rejected' && <XCircle size={16} />}
                      {h.action === 'Started' && <Clock size={16} />}
                      {h.action === 'Concluded' && <CheckCircle size={16} />}
                      {h.action === 'Cancelled' && <XOctagon size={16} />}
                    </div>
                    <div className="timeline-content">
                      <div className="timeline-title">{ACTION_LABELS[h.action] ?? h.action}</div>
                      <div className="timeline-meta">
                        {h.userName && <span>👤 {h.userName}</span>}
                        <span>🕐 {formatDate(h.occurredAt)}</span>
                      </div>
                      {h.observation && (
                        <div className="timeline-obs">{h.observation}</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Action Modals */}
      {action === 'approve' && (
        <ActionModal
          title="Aprovar Solicitação"
          placeholder="Ex: Aprovado! Boas férias!"
          actionLabel="Confirmar Aprovação"
          actionClass="btn-success"
          onConfirm={handleAction}
          onClose={() => setAction(null)}
        />
      )}
      {action === 'reject' && (
        <ActionModal
          title="Rejeitar Solicitação"
          placeholder="Ex: Período em conflito com projeto importante."
          actionLabel="Confirmar Rejeição"
          actionClass="btn-danger"
          onConfirm={handleAction}
          onClose={() => setAction(null)}
        />
      )}
      {action === 'cancel' && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setAction(null)}>
          <div className="modal" style={{ maxWidth: 400 }}>
            <div className="modal-header">
              <h3>Cancelar Solicitação</h3>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 20 }}>
              Tem certeza que deseja cancelar esta solicitação de férias? Esta ação não pode ser desfeita.
            </p>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setAction(null)}>Não</button>
              <button className="btn btn-danger" onClick={() => handleAction('')} disabled={submitting}>
                {submitting ? 'Cancelando...' : 'Sim, Cancelar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
