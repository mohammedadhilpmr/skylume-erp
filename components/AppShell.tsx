'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, FolderKanban, ArrowDownCircle,
  ArrowUpCircle, Building2, TrendingUp, Users, Menu, X
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/projects', label: 'Projects', icon: FolderKanban },
  { href: '/income', label: 'Income', icon: ArrowDownCircle },
  { href: '/expenses', label: 'Expenses', icon: ArrowUpCircle },
  { href: '/company-expenses', label: 'Company Exp.', icon: Building2 },
  { href: '/profit', label: 'P&L', icon: TrendingUp },
  { href: '/partners', label: 'Partners', icon: Users },
];

const mobileNav = navItems.slice(0, 5);

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Desktop Sidebar */}
      <aside className="sidebar" style={{
        width: 220, flexShrink: 0, background: 'var(--surface)',
        borderRight: '1px solid var(--border)', display: 'flex',
        flexDirection: 'column', position: 'sticky', top: 0, height: '100vh',
        overflow: 'hidden',
      }}>
        {/* Logo */}
        <div style={{ padding: '28px 20px 20px', borderBottom: '1px solid var(--border)' }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.02em', margin: 0, color: 'var(--text-primary)' }}>
            Skylume
          </h1>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: '2px 0 0', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>
            Management ERP
          </p>
        </div>

        {/* Nav */}
        <nav style={{ padding: '16px 12px', flex: 1 }}>
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className={`sidebar-link ${pathname.startsWith(href) ? 'active' : ''}`}
              style={{ marginBottom: 2 }}>
              <Icon size={16} />
              {label}
            </Link>
          ))}
        </nav>

        <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border)' }}>
          <p style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}>
            © 2026 Skylume
          </p>
        </div>
      </aside>

      {/* Main */}
      <main className="main-content" style={{ flex: 1, overflow: 'auto' }}>
        {/* Mobile header */}
        <div style={{
          display: 'none', position: 'sticky', top: 0, background: 'var(--surface)',
          borderBottom: '1px solid var(--border)', padding: '14px 20px',
          alignItems: 'center', justifyContent: 'space-between', zIndex: 30,
        }} className="mobile-header">
          <h1 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>Skylume</h1>
        </div>
        <style>{`.mobile-header { display: flex !important; } @media (min-width: 769px) { .mobile-header { display: none !important; } }`}</style>

        {children}
      </main>

      {/* Bottom Nav */}
      <nav className="bottom-nav">
        {mobileNav.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className={`bottom-nav-item ${pathname.startsWith(href) ? 'active' : ''}`}>
            <Icon size={20} />
            {label.replace(' Exp.', '')}
          </Link>
        ))}
        <Link href="/partners" className={`bottom-nav-item ${pathname.startsWith('/partners') || pathname.startsWith('/profit') ? 'active' : ''}`}>
          <TrendingUp size={20} />
          More
        </Link>
      </nav>
    </div>
  );
}
