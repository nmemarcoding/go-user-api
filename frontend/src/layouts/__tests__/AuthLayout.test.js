import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import AuthLayout from '../AuthLayout';

describe('AuthLayout', () => {
  it('renders the brand link and the routed child via Outlet', () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<div>Auth Child</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: 'Workout App' })).toHaveAttribute('href', '/');
    expect(screen.getByText('Auth Child')).toBeInTheDocument();
  });
});
