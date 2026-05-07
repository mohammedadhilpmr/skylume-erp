'use client';
import AppShell from '@/components/AppShell';
import { usePartners, useIncome, useExpenses, useCompanyExpenses, addPartner, updatePartner, deletePartner } from '@/lib/hooks';
import { Partner } from '@/lib/types';
import { Plus, Pencil, Trash2, X, Users } from 'lucide-react';
import { useState } from 'react';

function fmt(n: number) { return `₹${Number(n).toLocaleString('en-IN')}`; }

const EMPTY: Omit<Partner, 'id'> = { name: '', role: '', sharePercent: 0.25, active: true, contactEmail: '' };

export default function PartnersPage() {
  const { data: partners, loading } = usePartners();
  const { data: income } = useIncome();
  const { data: expenses } = useExpenses();
  const { data: companyExp } = useCompanyExpenses();

  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Partner | null>(null);
  const [form, setForm] = useState<Omit<Partner, 'id'>>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Calculate totals
  const totalIncome = income.reduce((s, i) => s + Number(i.amountReceived), 0);
  const totalProjectExp = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const totalCompanyExp = companyExp.reduce((s, e) => s + Number(e.amount), 0);
  const netProfit = totalIncome - totalProjectExp - totalCompanyExp;

  const totalShare = partners.filter(p => p.active).reduce((s, p) => s + Number(p.sharePercent), 0);
  const isValid = Math.abs(totalShare - 1) < 0.001;

  const openAdd = () => { setForm(EMPTY); setEditing(null); setModal(true); };
  const openEdit = (p: Partner) => { setForm({ ...p }); setEditing(p); setModal(true); };

  const save = async () => {
    if (!form.name) return;
    setSaving(true);
    try {
      if (editing) await updatePartner(editing.id, form);
      else await addPartner(form);
      setModal(false);
    } finally { setSaving(false); }
  };

  return (
    <AppShell>
      <div style={{ padding: '32px 28px', maxWidth: 1000 }} className="fade-in">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
          <div>
            <h2 className="serif" style={{ fontSize: 32, fontWeight: 600, margin: 0 }}>Partners</h2>
            <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0', fontSize: 14 }}>
              {partners.length} partners · Share allocation: {(totalShare * 100).toFixed(0)}%
              {isValid && <span style={{ color: 'var(--accent)', marginLeft: 8, fontWeight: 600 }}>✓ Valid</span>}
              {!isValid && partners.length > 0 && <span style={{ color: 'var(--danger)', marginLeft: 8, fontWeight: 600 }}>⚠ Must equal 100%</span>}
            </p>
          </div>
          <button className="btn-primary" onClick={openAdd}><Plus size={15} /> Add Partner</button>
        </div>

        {/* Net Profit Banner */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '20px 24px', marginBottom: 24, display: 'flex', gap: 32, flexWrap: 'wrap' }}>
          <div>
            <p style={{ margin: '0 0 2px', fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>Total Net Profit</p>
            <p style={{ margin: 0, fontSize: 28, fontWeight: 700, fontFamily: 'Cormorant Garamond, serif', color: netProfit >= 0 ? 'var(--accent)' : 'var(--danger)' }}>{fmt(netProfit)}</p>
          </div>
          {isValid && partners.filter(p => p.active).map(p => (
            <div key={p.id}>
              <p style={{ margin: '0 0 2px', fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>{p.name}</p>
              <p style={{ margin: 0, fontSize: 22, fontWeight: 700, fontFamily: 'Cormorant Garamond, serif', color: 'var(--text-primary)' }}>{fmt(netProfit * Number(p.sharePercent))}</p>
              <p style={{ margin: '2px 0 0', fontSize: 11, color: 'var(--text-muted)' }}>{(Number(p.sharePercent) * 100).toFixed(0)}% share</p>
            </div>
          ))}
        </div>

        {/* Partners Table */}
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }} className="loading-pulse">Loading…</div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>{['Partner Name', 'Role', 'Share %', 'Status', 'Profit Share', 'Actions'].map(h => <th key={h}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {partners.map(p => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600 }}>{p.name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{p.role}</td>
                    <td style={{ fontWeight: 600 }}>{(Number(p.sharePercent) * 100).toFixed(0)}%</td>
                    <td>
                      <span style={{
                        padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em',
                        background: p.active ? 'var(--accent-light)' : 'var(--surface-2)',
                        color: p.active ? 'var(--accent)' : 'var(--text-muted)',
                      }}>
                        {p.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--accent)' }}>
                      {p.active && isValid ? fmt(netProfit * Number(p.sharePercent)) : '—'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button onClick={() => openEdit(p)} style={{ padding: '5px 8px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--surface)', cursor: 'pointer', color: 'var(--text-secondary)' }}><Pencil size={13} /></button>
                        <button onClick={() => setDeleteId(p.id)} style={{ padding: '5px 8px', borderRadius: 6, border: '1px solid #F5C6C3', background: 'var(--danger-light)', cursor: 'pointer', color: 'var(--danger)' }}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {partners.length === 0 && (
                  <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>
                    <Users size={32} color="var(--border)" style={{ display: 'block', margin: '0 auto 12px' }} />
                    No partners configured yet.
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setModal(false); }}>
          <div className="modal">
            <div style={{ padding: '24px 24px 16px', display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', marginBottom: 24 }}>
              <h3 className="serif" style={{ fontSize: 22, fontWeight: 600, margin: 0 }}>{editing ? 'Edit Partner' : 'Add Partner'}</h3>
              <button onClick={() => setModal(false)} style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={18} /></button>
            </div>
            <div style={{ padding: '0 24px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div><label className="label">Partner Name</label><input className="input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Adhil" /></div>
              <div><label className="label">Role</label><input className="input" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} placeholder="e.g. Managing Partner" /></div>
              <div>
                <label className="label">Share % (decimal, e.g. 0.25 = 25%)</label>
                <input className="input" type="number" step="0.01" min="0" max="1" value={form.sharePercent} onChange={e => setForm(f => ({ ...f, sharePercent: Number(e.target.value) }))} />
              </div>
              <div><label className="label">Contact Email (optional)</label><input className="input" type="email" value={form.contactEmail || ''} onChange={e => setForm(f => ({ ...f, contactEmail: e.target.value }))} /></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <input type="checkbox" id="active" checked={form.active} onChange={e => setForm(f => ({ ...f, active: e.target.checked }))} style={{ width: 16, height: 16 }} />
                <label htmlFor="active" style={{ fontSize: 13, color: 'var(--text-secondary)', cursor: 'pointer' }}>Active partner</label>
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
              <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--danger-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}><Trash2 size={20} color="var(--danger)" /></div>
              <h3 className="serif" style={{ fontSize: 22, margin: '0 0 8px' }}>Remove Partner?</h3>
              <p style={{ color: 'var(--text-secondary)', margin: '0 0 24px', fontSize: 13 }}>This cannot be undone.</p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                <button className="btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
                <button className="btn-danger" onClick={async () => { await deletePartner(deleteId!); setDeleteId(null); }}>Remove</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
