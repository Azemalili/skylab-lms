import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ProtectedRoute from './ProtectedRoute.jsx';
import { useAuthStore } from '../../store/authStore.js';

vi.mock('../../api/authApi.js', () => ({
  getCurrentUser: vi.fn(() => Promise.resolve({
    user: { id: 1, email: 'test@skylab.mk', roles: [{ role: 'teacher', location_id: 1 }] },
  })),
}));

describe('ProtectedRoute', () => {
  beforeEach(() => useAuthStore.getState().clearSession());

  it('redirects anonymous users to login', () => {
    render(
      <MemoryRouter initialEntries={['/overview']}>
        <Routes>
          <Route path="/login" element={<p>Login screen</p>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/overview" element={<p>Private screen</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText('Login screen')).toBeInTheDocument();
  });

  it('renders protected content for authenticated users', () => {
    useAuthStore.setState({ token: 'test-token' });
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/overview']}>
          <Routes>
            <Route element={<ProtectedRoute />}>
              <Route path="/overview" element={<p>Private screen</p>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    );
    expect(screen.getByText('Private screen')).toBeInTheDocument();
  });
});
