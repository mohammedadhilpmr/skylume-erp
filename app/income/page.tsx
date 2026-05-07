'use client';
import AppShell from '@/components/AppShell';
import { useIncome, useProjects, addIncome, updateIncome, deleteIncome } from '@/lib/hooks';
import { Income } from '@/lib/types';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { format } from 'date-fns';

function fmt(n: number) { return `₹${Number(n).toLocaleString('en-IN')}`; }

const EMPTY: Omit<Income, 'id'> = {
  date: '', projectId: '', clientName: '', amountReceived: 0, paymentMode: 'UPI', month: '',
};

function getMonth(date: string) {
  if (!date) return '';
  const d = new Date(date);
  return `${d.toLocaleString('en', { month: 'short' })}-${d.getFullYear()}`;
}

export default function IncomePage() {
  const { data: income, loading } = useIncome();
  const { data: projects } = useProjects();
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Income | null>(null);
  const [form, setForm] = useState<Omit<Income, 'id'>>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const openAdd = () => { setForm(EMPTY); setEditing(null); setModal(true); };
  const openEdit = (i: Income) => { setForm({ ...i }); setEditing(i); setModal(true); };

  const save = async () => {
    if (!form.date || !form.projectId || !form.amountReceived) return;
    setSaving(true);
    const month = getMonth(form.date);
    try {
      if (editing) await updateIncome(editing.id, { ...form, month });
      else await addIncome({ ...form, month });
      setModal(false);
    } finally { setSaving(false); }
  };

  const sorted = [...income].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const total = income.reduce((s, i) => s + Number(i.amountReceived), 0);

  return (
    <AppShell>
      <div style={{ padding: '32px 28px', maxWidth: 1100 }} className="fade-in">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
          <div>
            <h2 className="serif" style={{ fontSize: 32, fontWeight: 600, margin: 0 }}>Income</h2>
            <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0', fontSize: 14 }}>
              {income.length} entries · Total: <strong style={{ color: 'var(--accent)' }}>{fmt(total)}</strong>
            </p>
          </div>
          <button className="btn-primary" onClick={openAdd}><Plus size={15} /> Add Income</button>
        </div>

        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }} className="loading-pulse">Loading…</div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  {['Date', 'Project ID', 'Client', 'Amount', 'Payment Mode', 'Month', 'Actions'].map(h => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sorted.map(i => (
                  <tr key={i.id}>
                    <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{i.date ? new Date(i.date).toLocaleDateString('en-IN') : '—'}</td>
                    <td><code style={{ fontSize: 11, background: 'var(--surface-2)', padding: '2px 6px', borderRadius: 4 }}>{i.projectId}</code></td>
                    <td>{i.clientName}</td>
                    <td style={{ fontWeight: 600, color: 'var(--accent)' }}>{fmt(Number(i.amountReceived))}</td>
                    <td><span style={{ background: 'var(--info-light)', color: 'var(--info)', padding: '2px 8px', borderRadius: 12, fontSize: 11, fontWeight: 600 }}>{i.paymentMode}</span></td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{i.month}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button onClick={() => openEdit(i)} style={{ padding: '5px 8px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--surface)', cursor: 'pointer', color: 'var(--text-secondary)' }}><Pencil size={13} /></button>
                        <button onClick={() => setDeleteId(i.id)} style={{ padding: '5px 8px', borderRadius: 6, border: '1px solid #F5C6C3', background: 'var(--danger-light)', cursor: 'pointer', color: 'var(--danger)' }}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {sorted.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>No income recorded yet.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setModal(false); }}>
          <div className="modal">
            <div style={{ padding: '24px 24px 16px', display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', marginBottom: 24 }}>
              <h3 className="serif" style={{ fontSize: 22, fontWeight: 600, margin: 0 }}>{editing ? 'Edit Income' : 'Add Income'}</h3>
              <button onClick={() => setModal(false)} style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={18} /></button>
            </div>
            <div style={{ padding: '0 24px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label className="label">Date</label>
                <input className="input" type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
              </div>
              <div>
                <label className="label">Project</label>
                <select className="input" value={form.projectId} onChange={e => {
                  const p = projects.find(pr => pr.projectId === e.target.value);
                  setForm(f => ({ ...f, projectId: e.target.value, clientName: p?.clientName || f.clientName }));
                }}>
                  <option value="">Select project…</option>
                  {projects.map(p => <option key={p.id} value={p.projectId}>{p.projectId} — {p.projectName}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Client Name</label>
                <input className="input" value={form.clientName} onChange={e => setForm(f => ({ ...f, clientName: e.target.value }))} placeholder="Client name" />
              </div>
              <div>
                <label className="label">Amount Received (₹)</label>
                <input className="input" type="number" value={form.amountReceived} onChange={e => setForm(f => ({ ...f, amountReceived: Number(e.target.value) }))} placeholder="0" />
              </div>
              <div>
                <label className="label">Payment Mode</label>
                <select className="input" value={form.paymentMode} onChange={e => setForm(f => ({ ...f, paymentMode: e.target.value }))}>
                  {['UPI', 'Cash', 'Bank Transfer', 'Cheque', 'Card'].map(m => <option key={m}>{m}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button className="btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button className="btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setDeleteId(null); }}>
          <div className="modal" style={{ maxWidth: 380 }}>
            <div style={{ padding: 28, textAlign: 'center' }}>
              <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--danger-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <Trash2 size={20} color="var(--danger)" />
              </div>
              <h3 className="serif" style={{ fontSize: 22, margin: '0 0 8px' }}>Delete Entry?</h3>
              <p style={{ color: 'var(--text-secondary)', margin: '0 0 24px', fontSize: 13 }}>This cannot be undone.</p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                <button className="btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
                <button className="btn-danger" onClick={async () => { await deleteIncome(deleteId!); setDeleteId(null); }}>Delete</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
