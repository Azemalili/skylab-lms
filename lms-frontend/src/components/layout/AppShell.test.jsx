import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import AppShell from './AppShell.jsx';
import { useAuthStore } from '../../store/authStore.js';

const open = (role) => {
  useAuthStore.setState({
    token: 'test',
    user: { name: 'Drita Aliu', email: 'drita@skylab.test', roles: [{ role, location_id: 1 }] },
    activeContext: { role, location_id: 1 },
  });
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={['/overview']}>
        <Routes><Route element={<AppShell />}><Route path="*" element={<p>Faqja</p>} /></Route></Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
};
const side = () => screen.getByRole('navigation', { name: 'Navigimi kryesor' });
const quick = () => screen.getByRole('navigation', { name: 'Navigimi i shpejtë' });
const names = (nav, role) => within(nav).queryAllByRole(role).map((item) => item.textContent);

describe('AppShell', () => {
  beforeEach(() => localStorage.clear());

  it('keeps every administrator menu item in the original order', () => {
    open('administrator');
    expect(names(side(), 'link')).toEqual([
      'Përmbledhje', 'Aplikimet', 'Gjeneratat', 'Programet', 'Lëndët', 'Grupet', 'Vijueshmëria',
      'Vlerësimet', 'Pagesat', 'Përdoruesit dhe rolet', 'Mësimdhënësit', 'Prindërit', 'Nxënësit',
    ]);
    expect(screen.getByText('Cilësimet')).toBeInTheDocument();
    expect(screen.getByText('Ndrysho hapësirën e punës')).toBeInTheDocument();
    expect(screen.getByText('Dil')).toBeInTheDocument();
  });

  it('opens the full menu from the bottom menu', async () => {
    open('administrator');
    expect(names(quick(), 'link')).toEqual(['Përmbledhje', 'Aplikimet', 'Gjeneratat', 'Programet', 'Lëndët']);
    const sidebar = side().closest('.sidebar');
    expect(sidebar).not.toHaveClass('is-open');
    await userEvent.click(within(quick()).getByRole('button', { name: 'Më shumë' }));
    expect(sidebar).toHaveClass('is-open');
    await userEvent.click(within(side()).getByText('Pagesat'));
    expect(sidebar).not.toHaveClass('is-open');
  });

  it('fits a role with only two menu items', () => {
    open('student');
    expect(names(quick(), 'link')).toEqual(['Përmbledhje', 'Mësimi im']);
    expect(within(quick()).getByRole('button', { name: 'Më shumë' })).toBeInTheDocument();
  });

  it('keeps navigation accessible when collapsed and restores the logo on expansion', async () => {
    open('administrator');
    const shell = side().closest('.app-shell');
    const links = within(side()).getAllByRole('link');
    expect(shell).not.toHaveClass('menu-hidden');
    await userEvent.click(screen.getByRole('button', { name: 'Fshih menynë' }));
    expect(shell).toHaveClass('menu-hidden');
    expect(screen.getByRole('button', { name: 'Hap menynë' })).toHaveFocus();
    for (const link of links) {
      expect(link).toHaveAccessibleName(link.title);
      expect(link.querySelector('svg')).toBeInTheDocument();
    }
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('img', { name: 'SkyLab Education Center' })).toBeVisible();
    expect(shell).not.toHaveClass('menu-hidden');
    expect(screen.getByRole('button', { name: 'Fshih menynë' })).toHaveFocus();
  });

  it('remembers a hidden side menu', async () => {
    const first = open('administrator');
    await userEvent.click(screen.getByRole('button', { name: 'Fshih menynë' }));
    first.unmount();
    open('administrator');
    expect(side().closest('.app-shell')).toHaveClass('menu-hidden');
  });
});
