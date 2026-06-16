import { API, rest } from '../../mocks/handlers';
import { server } from '../../mocks/server';
import {
  createProfile,
  deleteProfile,
  getProfile,
  patchProfile,
  updateProfile,
} from '../profile';

// Exercises the real axios stack (api + apiHelpers) through MSW.
describe('profile service', () => {
  it('getProfile unwraps the data envelope', async () => {
    server.use(
      rest.get(`${API}/profile`, (req, res, ctx) => res(ctx.json({ data: { profile: { id: 1 } } })))
    );
    expect(await getProfile()).toEqual({ profile: { id: 1 } });
  });

  it('createProfile POSTs the payload and returns the created profile', async () => {
    let received = null;
    server.use(
      rest.post(`${API}/profile`, async (req, res, ctx) => {
        received = await req.json();
        return res(ctx.status(201), ctx.json({ data: { profile: { id: 9, name: 'Jo' } } }));
      })
    );

    const result = await createProfile({ name: 'Jo' });
    expect(received).toEqual({ name: 'Jo' });
    expect(result).toEqual({ profile: { id: 9, name: 'Jo' } });
  });

  it('updateProfile PUTs the payload', async () => {
    server.use(
      rest.put(`${API}/profile`, (req, res, ctx) => res(ctx.json({ data: { profile: { id: 1, name: 'Up' } } })))
    );
    expect(await updateProfile({ name: 'Up' })).toEqual({ profile: { id: 1, name: 'Up' } });
  });

  it('patchProfile PATCHes the payload', async () => {
    server.use(
      rest.patch(`${API}/profile`, (req, res, ctx) => res(ctx.json({ data: { profile: { id: 1, bio: 'hi' } } })))
    );
    expect(await patchProfile({ bio: 'hi' })).toEqual({ profile: { id: 1, bio: 'hi' } });
  });

  it('deleteProfile DELETEs and returns the response data', async () => {
    server.use(
      rest.delete(`${API}/profile`, (req, res, ctx) => res(ctx.json({ data: { deleted: true } })))
    );
    expect(await deleteProfile()).toEqual({ deleted: true });
  });

  it('propagates server errors to the caller', async () => {
    server.use(
      rest.get(`${API}/profile`, (req, res, ctx) => res(ctx.status(500), ctx.json({ message: 'boom' })))
    );
    await expect(getProfile()).rejects.toBeDefined();
  });
});
