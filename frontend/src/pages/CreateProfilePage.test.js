import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { API, rest } from '../mocks/handlers';
import { server } from '../mocks/server';
import useProfileStore from '../store/profileStore';
import CreateProfilePage from './CreateProfilePage';

const renderCreate = () =>
  render(
    <MemoryRouter initialEntries={['/profile/create']}>
      <Routes>
        <Route path="/profile/create" element={<CreateProfilePage />} />
        <Route path="/" element={<div>App Home</div>} />
      </Routes>
    </MemoryRouter>
  );

const fillRequired = () => {
  fireEvent.change(screen.getByLabelText('First Name'), { target: { value: 'Jo' } });
  fireEvent.change(screen.getByLabelText('Last Name'), { target: { value: 'Lee' } });
  fireEvent.change(screen.getByLabelText('Height'), { target: { value: '180' } });
};

describe('CreateProfilePage', () => {
  beforeEach(() => {
    useProfileStore.setState({ profile: null, profileStatus: 'idle', profileError: null });
  });

  it('validates required name and height fields', () => {
    renderCreate();
    fireEvent.click(screen.getByRole('button', { name: 'Create profile' }));

    expect(screen.getByText('First name is required')).toBeInTheDocument();
    expect(screen.getByText('Last name is required')).toBeInTheDocument();
    expect(screen.getByText('Height is required')).toBeInTheDocument();
  });

  it('creates the profile and redirects into the app', async () => {
    let received = null;
    server.use(
      rest.post(`${API}/profile`, async (req, res, ctx) => {
        received = await req.json();
        return res(ctx.status(201), ctx.json({ data: { profile: { id: 1, first_name: 'Jo', last_name: 'Lee' } } }));
      })
    );

    renderCreate();
    fillRequired();
    fireEvent.click(screen.getByRole('button', { name: 'Create profile' }));

    expect(await screen.findByText('App Home')).toBeInTheDocument();
    expect(received).toMatchObject({ first_name: 'Jo', last_name: 'Lee' });
    expect(useProfileStore.getState().profile).toMatchObject({ id: 1 });
  });

  it('shows a friendly message when a profile already exists (409)', async () => {
    server.use(rest.post(`${API}/profile`, (req, res, ctx) => res(ctx.status(409), ctx.json({ message: 'exists' }))));

    renderCreate();
    fillRequired();
    fireEvent.click(screen.getByRole('button', { name: 'Create profile' }));

    expect(await screen.findByText('A profile already exists for this account.')).toBeInTheDocument();
  });

  it('surfaces other API errors', async () => {
    server.use(rest.post(`${API}/profile`, (req, res, ctx) => res(ctx.status(500), ctx.json({ message: 'Server error' }))));

    renderCreate();
    fillRequired();
    fireEvent.click(screen.getByRole('button', { name: 'Create profile' }));

    expect(await screen.findByText('Server error')).toBeInTheDocument();
  });
});
