import { login } from '../../services/auth';
import { API, rest } from '../handlers';
import { server } from '../server';

// Confirms the MSW server intercepts the app's real axios client (not a jest mock
// of the service). This is the pattern every integration test will reuse:
// install handlers with server.use(...) and call the real service/page.
describe('MSW test harness', () => {
  it('intercepts the app axios client and returns the mocked envelope', async () => {
    server.use(
      rest.post(`${API}/auth/login`, (req, res, ctx) =>
        res(ctx.status(200), ctx.json({ data: { token: 'tok-123', user: { id: 7, email: 'a@b.com' } } }))
      )
    );

    const data = await login({ email: 'a@b.com', password: 'secret' });

    expect(data).toEqual({ token: 'tok-123', user: { id: 7, email: 'a@b.com' } });
  });

  it('surfaces mocked error responses through the service layer', async () => {
    server.use(
      rest.post(`${API}/auth/login`, (req, res, ctx) =>
        res(ctx.status(401), ctx.json({ message: 'Invalid credentials' }))
      )
    );

    await expect(login({ email: 'a@b.com', password: 'wrong' })).rejects.toBeDefined();
  });
});
