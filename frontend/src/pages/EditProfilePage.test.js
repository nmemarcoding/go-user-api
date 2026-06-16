import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { API, rest } from '../mocks/handlers';
import { server } from '../mocks/server';
import useProfileStore from '../store/profileStore';
import EditProfilePage from './EditProfilePage';

const loadedProfile = {
  first_name: 'Jo',
  last_name: 'Lee',
  height_value: 180,
  height_unit: 'cm',
  current_weight_value: 80,
  current_weight_unit: 'kg',
  goal_weight_value: 75,
  goal_weight_unit: 'kg',
};

const renderEdit = () =>
  render(
    <MemoryRouter initialEntries={['/profile/edit']}>
      <Routes>
        <Route path="/profile/edit" element={<EditProfilePage />} />
        <Route path="/profile" element={<div>Profile Screen</div>} />
        <Route path="/profile/create" element={<div>Create Screen</div>} />
      </Routes>
    </MemoryRouter>
  );

describe('EditProfilePage', () => {
  beforeEach(() => {
    useProfileStore.setState({ profile: null, profileStatus: 'idle', profileError: null, fetchProfile: vi.fn() });
  });

  it('shows the loader while the profile is loading', () => {
    useProfileStore.setState({ profileStatus: 'loading' });
    renderEdit();
    expect(screen.getByText(/Loading profile/i)).toBeInTheDocument();
  });

  it('prefills the form from the loaded profile', () => {
    useProfileStore.setState({ profileStatus: 'loaded', profile: loadedProfile });
    renderEdit();
    expect(screen.getByLabelText('First Name')).toHaveValue('Jo');
    expect(screen.getByLabelText('Last Name')).toHaveValue('Lee');
  });

  it('disables Save until something changes, then saves and returns to profile', async () => {
    let received = null;
    server.use(
      rest.put(`${API}/profile`, async (req, res, ctx) => {
        received = await req.json();
        return res(ctx.json({ data: { profile: { ...loadedProfile, first_name: 'Jordan' } } }));
      })
    );

    useProfileStore.setState({ profileStatus: 'loaded', profile: loadedProfile });
    renderEdit();

    expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled();

    fireEvent.change(screen.getByLabelText('First Name'), { target: { value: 'Jordan' } });
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeEnabled();

    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Profile Screen')).toBeInTheDocument();
    expect(received).toMatchObject({ first_name: 'Jordan' });
    expect(useProfileStore.getState().profile).toMatchObject({ first_name: 'Jordan' });
  });

  it('surfaces an API error on a failed save', async () => {
    server.use(rest.put(`${API}/profile`, (req, res, ctx) => res(ctx.status(422), ctx.json({ message: 'Invalid data' }))));

    useProfileStore.setState({ profileStatus: 'loaded', profile: loadedProfile });
    renderEdit();
    fireEvent.change(screen.getByLabelText('Last Name'), { target: { value: 'Leeson' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Invalid data')).toBeInTheDocument();
  });
});
