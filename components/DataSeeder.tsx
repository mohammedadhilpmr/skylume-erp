'use client';
import { useEffect, useState } from 'react';
import { collection, getDocs, addDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import {
  SEED_PROJECTS, SEED_INCOME, SEED_EXPENSES,
  SEED_COMPANY_EXPENSES, SEED_PARTNERS
} from '@/lib/seedData';

export default function DataSeeder() {
  const [seeded, setSeeded] = useState(false);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    const check = async () => {
      try {
        const snap = await getDocs(collection(db, 'projects'));
        if (snap.empty) {
          setSeeding(true);
          const all = [
            ...SEED_PROJECTS.map(d => ({ col: 'projects', data: { ...d, createdAt: new Date().toISOString() } })),
            ...SEED_INCOME.map(d => ({ col: 'income', data: { ...d, createdAt: new Date().toISOString() } })),
            ...SEED_EXPENSES.map(d => ({ col: 'expenses', data: { ...d, createdAt: new Date().toISOString() } })),
            ...SEED_COMPANY_EXPENSES.map(d => ({ col: 'companyExpenses', data: { ...d, createdAt: new Date().toISOString() } })),
            ...SEED_PARTNERS.map(d => ({ col: 'partners', data: { ...d, createdAt: new Date().toISOString() } })),
          ];
          await Promise.all(all.map(({ col, data }) => addDoc(collection(db, col), data)));
          setSeeding(false);
          setSeeded(true);
        } else {
          setSeeded(true);
        }
      } catch (e) {
        setSeeding(false);
        setSeeded(true);
      }
    };
    check();
  }, []);

  if (seeding) {
    return (
      <div style={{
        position: 'fixed', inset: 0, background: 'var(--bg)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 100, flexDirection: 'column', gap: 16
      }}>
        <div style={{ width: 40, height: 40, border: '3px solid var(--border)', borderTop: '3px solid var(--accent)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Setting up your workspace…</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      </div>
    );
  }

  return null;
}
