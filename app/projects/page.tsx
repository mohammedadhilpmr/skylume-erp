'use client';
import AppShell from '@/components/AppShell';
import { useProjects, addProject, updateProject, deleteProject } from '@/lib/hooks';
import { Project } from '@/lib/types';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { useState } from 'react';

const STATUSES = ['Completed', 'Discussion', 'In Progress', 'On Hold', 'Cancelled'] as const;

function badgeClass(status: string) {
  const m: Record<string, string> = { Completed: 'badge-completed', Discussion: 'badge-discussion', 'In Progress': 'badge-progress', 'On Hold': 'badge-hold', Cancelled: 'badge-cancelled' };
  return `badge ${m[status] || 'badge-hold'}`;
}

function fmt(n: number) {
  return `₹${Number(n).toLocaleString('en-IN')}`;
}

const EMPTY: Omit<Project, 'id'> = {
  projectId: '', projectName: '', clientName: '', location: '',
  startDate: '', expectedEndDate: '', status: 'Discussion', contractValue: 0,
};

export default function ProjectsPage() {
  const { data: projects, loading } = useProjects();
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [form, setForm] = useState<Omit<Project, 'id'>>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const openAdd = () => { setForm(EMPTY); setEditing(null); setModal(true); };
  const openEdit = (p: Project) => { setForm({ ...p }); setEditing(p); setModal(true); };

  const save = async () => {
    if (!form.projectId || !form.projectName) return;
    setSaving(true);
    try {
      if (editing) await updateProject(editing.id, form);
      else await addProject(form);
      setModal(false);
    } finally { setSaving(false); }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    await deleteProject(deleteId);
    setDeleteId(null);
  };

  const sorted = [...projects].sort((a, b) => a.projectId.localeCompare(b.projectId));

  return (
    <AppShell>
      <div style={{ padding: '32px 28px', maxWidth: 1200 }} className="fade-in">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
          <div>
            <h2 className="serif" style={{ fontSize: 32, fontWeight: 600, margin: 0 }}>Projects</h2>
            <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0', fontSize: 14 }}>{projects.length} total projects</p>
          </div>
          <button className="btn-primary" onClick={openAdd}><Plus size={15} /> New Project</button>
        </div>

        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }} className="loading-pulse">Loading projects…</div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  {['ID', 'Project Name', 'Client', 'Location', 'Start', 'End', 'Status', 'Contract Value', 'Actions'].map(h => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sorted.map(p => (
                  <tr key={p.id}>
                    <td><code style={{ fontSize: 11, background: 'var(--surface-2)', padding: '2px 6px', borderRadius: 4 }}>{p.projectId}</code></td>
                    <td style={{ maxWidth: 200, fontWeight: 500 }}>{p.projectName}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{p.clientName}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{p.location}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{p.startDate}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{p.expectedEndDate}</td>
                    <td><span className={badgeClass(p.status)}>{p.status}</span></td>
                    <td style={{ fontWeight: 600 }}>{fmt(Number(p.contractValue))}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button onClick={() => openEdit(p)} style={{ padding: '5px 8px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--surface)', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                          <Pencil size={13} />
                        </button>
                        <button onClick={() => setDeleteId(p.id)} style={{ padding: '5px 8px', borderRadius: 6, border: '1px solid #F5C6C3', background: 'var(--danger-light)', cursor: 'pointer', color: 'var(--danger)' }}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {sorted.length === 0 && (
                  <tr><td colSpan={9} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>No projects yet. Add your first project.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {modal && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setModal(false); }}>
          <div className="modal">
            <div style={{ padding: '24px 24px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: 16, marginBottom: 24 }}>
              <h3 className="serif" style={{ fontSize: 22, fontWeight: 600, margin: 0 }}>{editing ? 'Edit Project' : 'New Project'}</h3>
              <button onClick={() => setModal(false)} style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={18} /></button>
            </div>
            <div style={{ padding: '0 24px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              {[
                { label: 'Project ID', key: 'projectId', placeholder: 'PRJ-006' },
                { label: 'Project Name', key: 'projectName', placeholder: 'e.g. Residence Design' },
                { label: 'Client Name', key: 'clientName', placeholder: 'Client or company name' },
                { label: 'Location', key: 'location', placeholder: 'City, Area' },
                { label: 'Start Date', key: 'startDate', placeholder: '2026-05-01', type: 'date' },
                { label: 'Expected End Date', key: 'expectedEndDate', placeholder: '2026-06-01', type: 'date' },
              ].map(({ label, key, placeholder, type }) => (
                <div key={key}>
                  <label className="label">{label}</label>
                  <input className="input" type={type || 'text'} placeholder={placeholder}
                    value={(form as any)[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} />
                </div>
              ))}
              <div>
                <label className="label">Status</label>
                <select className="input" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as any }))}>
                  {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Contract Value (₹)</label>
                <input className="input" type="number" placeholder="0" value={form.contractValue}
                  onChange={e => setForm(f => ({ ...f, contractValue: Number(e.target.value) }))} />
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
                <button className="btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button className="btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save Project'}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setDeleteId(null); }}>
          <div className="modal" style={{ maxWidth: 380 }}>
            <div style={{ padding: 28, textAlign: 'center' }}>
              <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--danger-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <Trash2 size={20} color="var(--danger)" />
              </div>
              <h3 className="serif" style={{ fontSize: 22, fontWeight: 600, margin: '0 0 8px' }}>Delete Project?</h3>
              <p style={{ color: 'var(--text-secondary)', margin: '0 0 24px', fontSize: 13 }}>This action cannot be undone.</p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                <button className="btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
                <button className="btn-danger" onClick={confirmDelete}>Delete</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
