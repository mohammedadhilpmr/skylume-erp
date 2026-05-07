'use client';
import AppShell from '@/components/AppShell';
import { useIncome, useExpenses, useCompanyExpenses } from '@/lib/hooks';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

function fmt(n: number) { return `₹${Number(n).toLocaleString('en-IN')}`; }
function pct(n: number) { return `${(n * 100).toFixed(1)}%`; }

export default function ProfitPage() {
  const { data: income } = useIncome();
  const { data: expenses } = useExpenses();
  const { data: companyExp } = useCompanyExpenses();

  // Build monthly map
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const years = new Set([...income, ...expenses, ...companyExp].map(e => {
    const m = (e as any).month || '';
    return m.split('-')[1];
  }).filter(Boolean));

  const allMonths = new Set([
    ...income.map(i => i.month),
    ...expenses.map(e => e.month),
    ...companyExp.map(e => e.month),
  ]);

  const monthData: Array<{
    month: string; totalIncome: number; projectExp: number; companyExp: number; totalExp: number; netProfit: number; margin: number;
  }> = [];

  // Sort months chronologically
  const sortedMonths = [...allMonths].filter(Boolean).sort((a, b) => {
    const [ma, ya] = a.split('-');
    const [mb, yb] = b.split('-');
    const ai = Number(ya) * 12 + months.indexOf(ma);
    const bi = Number(yb) * 12 + months.indexOf(mb);
    return ai - bi;
  });

  sortedMonths.forEach(month => {
    const totalIncome = income.filter(i => i.month === month).reduce((s, i) => s + Number(i.amountReceived), 0);
    const projectExp = expenses.filter(e => e.month === month).reduce((s, e) => s + Number(e.amount), 0);
    const compExp = companyExp.filter(e => e.month === month).reduce((s, e) => s + Number(e.amount), 0);
    const totalExp = projectExp + compExp;
    const netProfit = totalIncome - totalExp;
    const margin = totalIncome > 0 ? netProfit / totalIncome : 0;
    monthData.push({ month, totalIncome, projectExp, companyExp: compExp, totalExp, netProfit, margin });
  });

  // Totals
  const totals = monthData.reduce((acc, m) => ({
    income: acc.income + m.totalIncome,
    projectExp: acc.projectExp + m.projectExp,
    companyExp: acc.companyExp + m.companyExp,
    totalExp: acc.totalExp + m.totalExp,
    netProfit: acc.netProfit + m.netProfit,
  }), { income: 0, projectExp: 0, companyExp: 0, totalExp: 0, netProfit: 0 });

  // Cumulative profit
  let cum = 0;
  const chartData = monthData.map(m => {
    cum += m.netProfit;
    return { ...m, monthShort: m.month.replace('-2026', '').replace('-2027', ''), cumulative: cum };
  });

  return (
    <AppShell>
      <div style={{ padding: '32px 28px', maxWidth: 1100 }} className="fade-in">
        <div style={{ marginBottom: 28 }}>
          <h2 className="serif" style={{ fontSize: 32, fontWeight: 600, margin: 0 }}>Profit & Loss</h2>
          <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0', fontSize: 14 }}>Auto-calculated from all income and expense records</p>
        </div>

        {/* Summary Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 28 }}>
          {[
            { label: 'Total Income', value: fmt(totals.income), color: 'var(--accent)', bg: 'var(--accent-light)' },
            { label: 'Project Expenses', value: fmt(totals.projectExp), color: 'var(--accent-2)', bg: '#F5EDE8' },
            { label: 'Company Expenses', value: fmt(totals.companyExp), color: 'var(--warning)', bg: 'var(--warning-light)' },
            { label: 'Total Expenses', value: fmt(totals.totalExp), color: 'var(--danger)', bg: 'var(--danger-light)' },
            { label: 'Net Profit', value: fmt(totals.netProfit), color: totals.netProfit >= 0 ? 'var(--accent)' : 'var(--danger)', bg: totals.netProfit >= 0 ? 'var(--accent-light)' : 'var(--danger-light)' },
          ].map(({ label, value, color, bg }) => (
            <div key={label} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '18px 20px' }}>
              <p style={{ margin: '0 0 4px', fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>{label}</p>
              <p style={{ margin: 0, fontSize: 22, fontWeight: 700, fontFamily: 'Cormorant Garamond, serif', color }}>{value}</p>
            </div>
          ))}
        </div>

        {/* Charts */}
        {chartData.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 28 }}>
            <div className="card" style={{ padding: 24 }}>
              <h3 className="serif" style={{ fontSize: 18, fontWeight: 600, margin: '0 0 16px' }}>Monthly Income vs Expenses</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartData} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="monthShort" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v/1000}K`} />
                  <Tooltip formatter={(v: any) => fmt(Number(v))} contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="totalIncome" fill="var(--accent)" radius={[4,4,0,0]} name="Income" />
                  <Bar dataKey="totalExp" fill="#E8D5CC" radius={[4,4,0,0]} name="Expenses" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="card" style={{ padding: 24 }}>
              <h3 className="serif" style={{ fontSize: 18, fontWeight: 600, margin: '0 0 16px' }}>Net Profit by Month</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="monthShort" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v/1000}K`} />
                  <Tooltip formatter={(v: any) => fmt(Number(v))} contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="netProfit" fill="var(--accent)" radius={[4,4,0,0]} name="Net Profit" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Monthly Table */}
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                {['Month', 'Total Income', 'Project Exp.', 'Company Exp.', 'Total Exp.', 'Net Profit', 'Margin', 'Cumulative'].map(h => <th key={h}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {chartData.map(m => (
                <tr key={m.month}>
                  <td style={{ fontWeight: 500 }}>{m.month}</td>
                  <td style={{ color: 'var(--accent)', fontWeight: 600 }}>{fmt(m.totalIncome)}</td>
                  <td style={{ color: 'var(--accent-2)' }}>{fmt(m.projectExp)}</td>
                  <td style={{ color: 'var(--warning)' }}>{fmt(m.companyExp)}</td>
                  <td style={{ color: 'var(--danger)' }}>{fmt(m.totalExp)}</td>
                  <td style={{ fontWeight: 700, color: m.netProfit >= 0 ? 'var(--accent)' : 'var(--danger)' }}>{fmt(m.netProfit)}</td>
                  <td><span style={{ fontSize: 12, color: m.margin >= 0 ? 'var(--accent)' : 'var(--danger)' }}>{pct(m.margin)}</span></td>
                  <td style={{ fontWeight: 600 }}>{fmt(m.cumulative)}</td>
                </tr>
              ))}
              {chartData.length === 0 && <tr><td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>No data yet. Add income and expenses to see P&L.</td></tr>}
              {chartData.length > 0 && (
                <tr style={{ background: 'var(--surface-2)', fontWeight: 700, borderTop: '2px solid var(--border)' }}>
                  <td>TOTAL</td>
                  <td style={{ color: 'var(--accent)' }}>{fmt(totals.income)}</td>
                  <td style={{ color: 'var(--accent-2)' }}>{fmt(totals.projectExp)}</td>
                  <td style={{ color: 'var(--warning)' }}>{fmt(totals.companyExp)}</td>
                  <td style={{ color: 'var(--danger)' }}>{fmt(totals.totalExp)}</td>
                  <td style={{ color: totals.netProfit >= 0 ? 'var(--accent)' : 'var(--danger)' }}>{fmt(totals.netProfit)}</td>
                  <td>{totals.income > 0 ? pct(totals.netProfit / totals.income) : '—'}</td>
                  <td>{fmt(totals.netProfit)}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
