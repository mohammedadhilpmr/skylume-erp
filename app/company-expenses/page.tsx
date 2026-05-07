'use client';
import AppShell from '@/components/AppShell';
import { useCompanyExpenses, addCompanyExpense, updateCompanyExpense, deleteCompanyExpense } from '@/lib/hooks';
import { CompanyExpense } from '@/lib/types';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { useState } from 'react';

function fmt(n: number) { return `₹${Number(n).toLocaleString('en-IN')}`; }

const CATS = ['Marketing', 'Misc', 'Utilities', 'Software', 'Office', 'Travel', 'Tax'];

function getMonth(date: string) {
  if (!date) return '';
  const d = new Date(date);
  return `${d.toLocaleString('en', { month: 'short' })}-${d.getFullYear()}`;
}

const EMPTY: Omit<CompanyExpense, 'id'> = { date: '', category: 'Misc', description: '', amount: 0, month: '' };

export default function CompanyExpensesPage() {
  const { data: expenses, loading } = useCompanyExpenses();
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<CompanyExpense | null>(null);
  const [form, setForm] = useState<Omit<CompanyExpense, 'id'>>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const openAdd = () => { setForm(EMPTY); setEditing(null); setModal(true); };
  const openEdit = (e: CompanyExpense) => { setForm({ ...e }); setEditing(e); setModal(true); };

  const save = async () => {
    if (!form.date || !form.description) return;
    setSaving(true);
    const month = getMonth(form.date);
    try {
      if (editing) await updateCompanyExpense(editing.id, { ...form, month });
      else await addCompanyExpense({ ...form, month });
      setModal(false);
    } finally { setSaving(false); }
  };

  const sorted = [...expenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const total = expenses.reduce((s, e) => s + Number(e.amount), 0);

  // Category breakdown
  const catMap: Record<string, number> = {};
  expenses.forEach(e => { catMap[e.category] = (catMap[e.category] || 0) + Number(e.amount); });

  return (
    <AppShell>
      <div style={{ padding: '32px 28px', maxWidth: 1100 }} className="fade-in">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
          <div>
            <h2 className="serif" style={{ fontSize: 32, fontWeight: 600, margin: 0 }}>Company Expenses</h2>
            <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0', fontSize: 14 }}>
              {expenses.length} entries · Total: <strong style={{ color: 'var(--accent-2)' }}>{fmt(total)}</strong>
            </p>
          </div>
          <button className="btn-primary" onClick={openAdd}><Plus size={15} /> Add Expense</button>
        </div>

        {/* Category Summary */}
        {Object.keys(catMap).length > 0 && (
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 24 }}>
            {Object.entries(catMap).map(([cat, amt]) => (
              <div key={cat} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 16px' }}>
                <p style={{ margin: 0, fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>{cat}</p>
                <p style={{ margin: '2px 0 0', fontSize: 16, fontWeight: 700, fontFamily: 'Cormorant Garamond, serif', color: 'var(--accent-2)' }}>{fmt(amt)}</p>
              </div>
            ))}
          </div>
        )}

        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }} className="loading-pulse">Loading…</div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>{['Date', 'Category', 'Description', 'Amount', 'Month', 'Actions'].map(h => <th key={h}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {sorted.map(e => (
                  <tr key={e.id}>
                    <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{new Date(e.date).toLocaleDateString('en-IN')}</td>
                    <td><span style={{ background: 'var(--surface-2)', color: 'var(--text-secondary)', padding: '2px 8px', borderRadius: 12, fontSize: 11, fontWeight: 600 }}>{e.category}</span></td>
                    <td>{e.description}</td>
                    <td style={{ fontWeight: 600, color: 'var(--accent-2)' }}>{fmt(Number(e.amount))}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{e.month}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button onClick={() => openEdit(e)} style={{ padding: '5px 8px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--surface)', cursor: 'pointer', color: 'var(--text-secondary)' }}><Pencil size={13} /></button>
                        <button onClick={() => setDeleteId(e.id)} style={{ padding: '5px 8px', borderRadius: 6, border: '1px solid #F5C6C3', background: 'var(--danger-light)', cursor: 'pointer', color: 'var(--danger)' }}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {sorted.length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>No company expenses yet.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setModal(false); }}>
          <div className="modal">
            <div style={{ padding: '24px 24px 16px', display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', marginBottom: 24 }}>
              <h3 className="serif" style={{ fontSize: 22, fontWeight: 600, margin: 0 }}>{editing ? 'Edit Expense' : 'Add Company Expense'}</h3>
              <button onClick={() => setModal(false)} style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={18} /></button>
            </div>
            <div style={{ padding: '0 24px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div><label className="label">Date</label><input className="input" type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} /></div>
              <div>
                <label className="label">Category</label>
                <select className="input" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                  {CATS.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div><label className="label">Description</label><input className="input" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="e.g. Meta Ads" /></div>
              <div><label className="label">Amount (₹)</label><input className="input" type="number" step="0.01" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: Number(e.target.value) }))} /></div>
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
              <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--danger-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}><Trash2 size={20} color="var(--danger)" /></div>
              <h3 className="serif" style={{ fontSize: 22, margin: '0 0 8px' }}>Delete Entry?</h3>
              <p style={{ color: 'var(--text-secondary)', margin: '0 0 24px', fontSize: 13 }}>This cannot be undone.</p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                <button className="btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
                <button className="btn-danger" onClick={async () => { await deleteCompanyExpense(deleteId!); setDeleteId(null); }}>Delete</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
