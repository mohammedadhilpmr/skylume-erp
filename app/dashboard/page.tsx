'use client';
import AppShell from '@/components/AppShell';
import DataSeeder from '@/components/DataSeeder';
import { useProjects, useIncome, useExpenses, useCompanyExpenses } from '@/lib/hooks';
import { TrendingUp, TrendingDown, FolderKanban, IndianRupee, ArrowUpRight, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';

function fmt(n: number) {
  if (Math.abs(n) >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (Math.abs(n) >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n.toFixed(0)}`;
}

export default function Dashboard() {
  const { data: projects } = useProjects();
  const { data: income } = useIncome();
  const { data: expenses } = useExpenses();
  const { data: companyExp } = useCompanyExpenses();

  const totalIncome = income.reduce((s, i) => s + Number(i.amountReceived), 0);
  const totalProjectExp = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const totalCompanyExp = companyExp.reduce((s, e) => s + Number(e.amount), 0);
  const totalExpenses = totalProjectExp + totalCompanyExp;
  const netProfit = totalIncome - totalExpenses;
  const profitMargin = totalIncome > 0 ? (netProfit / totalIncome) * 100 : 0;

  // Monthly breakdown
  const monthMap: Record<string, { income: number; expenses: number; profit: number }> = {};
  income.forEach(i => {
    const m = i.month || 'Unknown';
    if (!monthMap[m]) monthMap[m] = { income: 0, expenses: 0, profit: 0 };
    monthMap[m].income += Number(i.amountReceived);
  });
  expenses.forEach(e => {
    const m = e.month || 'Unknown';
    if (!monthMap[m]) monthMap[m] = { income: 0, expenses: 0, profit: 0 };
    monthMap[m].expenses += Number(e.amount);
  });
  companyExp.forEach(e => {
    const m = e.month || 'Unknown';
    if (!monthMap[m]) monthMap[m] = { income: 0, expenses: 0, profit: 0 };
    monthMap[m].expenses += Number(e.amount);
  });
  const chartData = Object.entries(monthMap)
    .map(([month, v]) => ({ month: month.replace('-2026', '').replace('-2027', ''), income: v.income, expenses: v.expenses, profit: v.income - v.expenses }))
    .filter(d => d.income > 0 || d.expenses > 0);

  const active = projects.filter(p => p.status !== 'Completed' && p.status !== 'Cancelled');
  const completedCount = projects.filter(p => p.status === 'Completed').length;
  const totalContract = projects.reduce((s, p) => s + Number(p.contractValue), 0);

  const stats = [
    { label: 'Total Income', value: fmt(totalIncome), sub: `${income.length} transactions`, color: 'var(--accent)', bg: 'var(--accent-light)', icon: TrendingUp },
    { label: 'Total Expenses', value: fmt(totalExpenses), sub: `Project + Company`, color: 'var(--accent-2)', bg: '#F5EDE8', icon: TrendingDown },
    { label: 'Net Profit', value: fmt(netProfit), sub: `${profitMargin.toFixed(1)}% margin`, color: netProfit >= 0 ? 'var(--accent)' : 'var(--danger)', bg: netProfit >= 0 ? 'var(--accent-light)' : 'var(--danger-light)', icon: IndianRupee },
    { label: 'Active Projects', value: active.length.toString(), sub: `${completedCount} completed`, color: 'var(--info)', bg: 'var(--info-light)', icon: FolderKanban },
  ];

  const recentIncome = [...income].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);

  return (
    <AppShell>
      <DataSeeder />
      <div style={{ padding: '32px 28px', maxWidth: 1200 }} className="fade-in">
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <h2 className="serif" style={{ fontSize: 32, fontWeight: 600, margin: 0, letterSpacing: '-0.02em' }}>
            Good day — Skylume
          </h2>
          <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0', fontSize: 14 }}>
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {/* Stat Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
          {stats.map(({ label, value, sub, color, bg, icon: Icon }) => (
            <div key={label} className="stat-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <p style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-secondary)', margin: '0 0 8px' }}>{label}</p>
                  <p style={{ fontSize: 26, fontWeight: 700, margin: 0, fontFamily: 'Cormorant Garamond, serif', color }}>{value}</p>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '4px 0 0' }}>{sub}</p>
                </div>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={18} color={color} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 32 }}>
          <div className="card" style={{ padding: 24 }}>
            <h3 className="serif" style={{ fontSize: 18, fontWeight: 600, margin: '0 0 20px' }}>Monthly Overview</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v/1000}K`} />
                <Tooltip formatter={(v: any) => fmt(Number(v))} contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="income" fill="var(--accent)" radius={[4,4,0,0]} name="Income" />
                <Bar dataKey="expenses" fill="#E8D5CC" radius={[4,4,0,0]} name="Expenses" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card" style={{ padding: 24 }}>
            <h3 className="serif" style={{ fontSize: 18, fontWeight: 600, margin: '0 0 20px' }}>Profit Trend</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v/1000}K`} />
                <Tooltip formatter={(v: any) => fmt(Number(v))} contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                <Line type="monotone" dataKey="profit" stroke="var(--accent)" strokeWidth={2} dot={{ fill: 'var(--accent)', r: 4 }} name="Profit" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bottom row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {/* Recent Income */}
          <div className="card" style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 className="serif" style={{ fontSize: 18, fontWeight: 600, margin: 0 }}>Recent Income</h3>
              <a href="/income" style={{ fontSize: 12, color: 'var(--accent)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
                View all <ArrowUpRight size={12} />
              </a>
            </div>
            {recentIncome.map(i => (
              <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border-soft)' }}>
                <div>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 500 }}>{i.clientName}</p>
                  <p style={{ margin: 0, fontSize: 11, color: 'var(--text-muted)' }}>{i.projectId} · {i.paymentMode}</p>
                </div>
                <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--accent)' }}>{fmt(Number(i.amountReceived))}</span>
              </div>
            ))}
            {recentIncome.length === 0 && <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No income recorded yet.</p>}
          </div>

          {/* Project Status */}
          <div className="card" style={{ padding: 24 }}>
            <h3 className="serif" style={{ fontSize: 18, fontWeight: 600, margin: '0 0 16px' }}>Projects Overview</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { label: 'Total Projects', value: projects.length, color: 'var(--text-primary)' },
                { label: 'Completed', value: completedCount, color: 'var(--accent)' },
                { label: 'In Discussion', value: projects.filter(p => p.status === 'Discussion').length, color: 'var(--warning)' },
                { label: 'In Progress', value: projects.filter(p => p.status === 'In Progress').length, color: 'var(--info)' },
                { label: 'Total Contract Value', value: fmt(totalContract), color: 'var(--text-primary)' },
              ].map(({ label, value, color }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'var(--surface-2)', borderRadius: 8 }}>
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{label}</span>
                  <span style={{ fontSize: 14, fontWeight: 700, color }}>{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
