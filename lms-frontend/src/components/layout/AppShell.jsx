import { useState } from 'react';
import { NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { logout } from '../../api/authApi.js';
import { navigation, roleLabels } from '../../config/navigation.js';
import { useAuthStore } from '../../store/authStore.js';
import Logo from '../common/Logo.jsx';
import NavigationIcon from './NavigationIcon.jsx';

export default function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, activeContext, clearSession } = useAuthStore();
  const navigate = useNavigate();
  const logoutMutation = useMutation({
    mutationFn: logout,
    onSettled: () => {
      clearSession();
      navigate('/login', { replace: true });
    },
  });

  if (!activeContext) return <Navigate to="/choose-context" replace />;

  const items = navigation.filter((item) =>
    item.roles.includes(activeContext.role)
  );

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'is-open' : ''}`}>
        <div className="sidebar-brand"><Logo official onDark /></div>
        <nav className="sidebar-nav" aria-label="Navigimi kryesor">
          <p className="nav-label">Hapësira e punës</p>
          {items.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              title={item.label}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon"><NavigationIcon name={item.icon} /></span>
              <span className="nav-text">{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-account">
          <div className="account-menu">
            <div className="account-menu-header">
              <strong>{user?.name || user?.email?.split('@')[0]}</strong>
              <span>{user?.email}</span>
            </div>
            <button onClick={() => navigate('/settings')}>
              <span aria-hidden="true">⚙</span> Settings
            </button>
            <button onClick={() => navigate('/choose-context')}>
              <span aria-hidden="true">⇄</span> Switch workspace
            </button>
            <button className="account-signout" onClick={() => logoutMutation.mutate()} disabled={logoutMutation.isPending}>
              <span aria-hidden="true">↗</span> {logoutMutation.isPending ? 'Duke dalë…' : 'Dil'}
            </button>
          </div>
          <div className="account-trigger" aria-label="Menyja e llogarisë">
            <span className="sidebar-avatar">{user?.email?.charAt(0).toUpperCase()}</span>
            <span className="account-copy nav-text">
              <strong>{user?.name || user?.email?.split('@')[0]}</strong>
              <small>{roleLabels[activeContext.role]}</small>
            </span>
            <span className="account-chevron nav-text" aria-hidden="true">⌃</span>
          </div>
        </div>
      </aside>

      {mobileOpen && <button className="sidebar-backdrop" aria-label="Mbyll menynë" onClick={() => setMobileOpen(false)} />}

      <div className="app-main">
        <header className="topbar">
          <button className="menu-button" onClick={() => setMobileOpen(true)} aria-label="Hap menynë">☰</button>
        </header>
        <main className="page"><Outlet /></main>
      </div>
    </div>
  );
}
