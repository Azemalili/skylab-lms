import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import RoleRoute from './RoleRoute.jsx';
import { useAuthStore } from '../../store/authStore.js';

describe('RoleRoute', () => {
  beforeEach(() => {
    useAuthStore.setState({
      token: 'test',
      user: { roles: [{ role: 'teacher', location_id: 1 }] },
      activeContext: { role: 'teacher', location_id: 1 },
    });
  });

  it('renders a module allowed for the active role', () => {
    render(
      <MemoryRouter initialEntries={['/attendance']}>
        <Routes>
          <Route path="/attendance" element={<RoleRoute roles={['teacher']}><p>Attendance page</p></RoleRoute>} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText('Attendance page')).toBeInTheDocument();
  });

  it('redirects a disallowed direct URL', () => {
    render(
      <MemoryRouter initialEntries={['/payments']}>
        <Routes>
          <Route path="/overview" element={<p>Overview page</p>} />
          <Route path="/payments" element={<RoleRoute roles={['admin']}><p>Payments page</p></RoleRoute>} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText('Overview page')).toBeInTheDocument();
  });
});
