import { useEffect, useRef, useState } from 'react';
import { NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { logout } from '../../api/authApi.js';
import { navigation, roleLabels } from '../../config/navigation.js';
import { useAuthStore } from '../../store/authStore.js';
import Logo from '../common/Logo.jsx';
import NavigationIcon from './NavigationIcon.jsx';

const MENU_HIDDEN_KEY = 'skylab-menu-hidden';

export default function AppShell() {
  const [menuHidden, setMenuHidden] = useState(() => localStorage.getItem(MENU_HIDDEN_KEY) === '1');
  const hideButton = useRef(null);
  const openButton = useRef(null);
  const focusAfterToggle = useRef(false);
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

  useEffect(() => {
    if (!focusAfterToggle.current) return;
    focusAfterToggle.current = false;
    (menuHidden ? openButton : hideButton).current?.focus();
  }, [menuHidden]);

  if (!activeContext) return <Navigate to="/choose-context" replace />;

  // On a computer. Tablets and phones open the menu from the bottom menu instead.
  const toggleMenu = () => {
    focusAfterToggle.current = true; // The button that was clicked disappears.
    localStorage.setItem(MENU_HIDDEN_KEY, menuHidden ? '0' : '1');
    setMenuHidden(!menuHidden);
  };
  const go = (path) => (event) => {
    event.currentTarget.blur(); // Focus keeps the account menu open.
    setMobileOpen(false);
    navigate(path);
  };
  const items = navigation.filter((item) =>
    item.roles.includes(activeContext.role)
  );

  return (
    <div className={`app-shell ${menuHidden ? 'menu-hidden' : ''}`}>
      {menuHidden && (
        <button ref={openButton} type="button" className="menu-toggle menu-open" aria-label="Hap menynë" title="Hap menynë" onClick={toggleMenu}>
          <NavigationIcon name="sidebar" />
        </button>
      )}
      <aside className={`sidebar ${mobileOpen ? 'is-open' : ''}`}>
        <div className="sidebar-brand">
          <Logo official />
          {!menuHidden && (
            <button ref={hideButton} type="button" className="menu-toggle" aria-label="Fshih menynë" title="Fshih menynë" onClick={toggleMenu}>
              <NavigationIcon name="sidebar" />
            </button>
          )}
        </div>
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
            <button onClick={go('/settings')}>
              <NavigationIcon name="settings" /> Cilësimet
            </button>
            <button onClick={go('/choose-context')}>
              <NavigationIcon name="switch" /> Ndrysho hapësirën e punës
            </button>
            <button className="account-signout" onClick={() => logoutMutation.mutate()} disabled={logoutMutation.isPending}>
              <NavigationIcon name="signout" /> {logoutMutation.isPending ? 'Duke dalë…' : 'Dil'}
            </button>
          </div>
          <button type="button" className="account-trigger" aria-label="Menyja e llogarisë">
            <span className="sidebar-avatar">{user?.email?.charAt(0).toUpperCase()}</span>
            <span className="account-copy nav-text">
              <strong>{user?.name || user?.email?.split('@')[0]}</strong>
              <small>{roleLabels[activeContext.role]}</small>
            </span>
            <span className="account-chevron nav-text" aria-hidden="true">⌃</span>
          </button>
        </div>
      </aside>

      {mobileOpen && <button className="sidebar-backdrop" aria-label="Mbyll menynë" onClick={() => setMobileOpen(false)} />}

      <div className="app-main">
        <main className="page"><Outlet /></main>
      </div>

      <nav className="bottom-menu" aria-label="Navigimi i shpejtë">
        {items.slice(0, 5).map((item, index) => (
          <NavLink key={item.path} to={item.path} className={({ isActive }) => `bottom-item ${isActive ? 'active' : ''} ${index > 2 ? 'tablet-only' : ''}`}>
            <NavigationIcon name={item.icon} /><span>{item.label}</span>
          </NavLink>
        ))}
        <button type="button" className="bottom-item" aria-expanded={mobileOpen} onClick={() => setMobileOpen(true)}>
          <NavigationIcon name="more" /><span>Më shumë</span>
        </button>
      </nav>
    </div>
  );
}
