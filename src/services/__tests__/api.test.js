import api from '../api';
import { API, rest } from '../../mocks/handlers';
import { server } from '../../mocks/server';
import { getAccessToken, getRefreshToken, setRefreshToken } from '../tokenStorage';

describe('api axios client — auth + 401 refresh interceptor', () => {
  const originalLocation = window.location;
  const assign = vi.fn();

  beforeAll(() => {
    Object.defineProperty(window, 'location', {
      configurable: true,
      writable: true,
      value: { pathname: '/', assign },
    });
  });

  afterAll(() => {
    Object.defineProperty(window, 'location', { configurable: true, writable: true, value: originalLocation });
  });

  const assignSpy = assign;

  beforeEach(() => {
    localStorage.clear();
    assign.mockClear();
    window.location.pathname = '/';
  });

  it('attaches the bearer token to outgoing requests', async () => {
    setRefreshToken('r');
    localStorage.setItem('workout_app_access_token', 'access-1');
    let authHeader = null;
    server.use(
      rest.get(`${API}/ping`, (req, res, ctx) => {
        authHeader = req.headers.get('authorization');
        return res(ctx.json({ data: { ok: true } }));
      })
    );

    await api.get('/ping');
    expect(authHeader).toBe('Bearer access-1');
  });

  it('refreshes the token on 401 and retries the original request', async () => {
    setRefreshToken('refresh-1');
    server.use(
      rest.post(`${API}/auth/refresh`, (req, res, ctx) =>
        res(ctx.json({ data: { access_token: 'new-access', refresh_token: 'new-refresh' } }))
      ),
      rest.get(`${API}/secure`, (req, res, ctx) =>
        req.headers.get('authorization') === 'Bearer new-access'
          ? res(ctx.json({ data: { ok: true } }))
          : res(ctx.status(401), ctx.json({ message: 'expired' }))
      )
    );

    const response = await api.get('/secure');
    expect(response.data.data).toEqual({ ok: true });
    expect(getAccessToken()).toBe('new-access');
    expect(getRefreshToken()).toBe('new-refresh');
  });

  it('clears the session and redirects when there is no refresh token', async () => {
    server.use(rest.get(`${API}/secure`, (req, res, ctx) => res(ctx.status(401), ctx.json({ message: 'no' }))));

    await expect(api.get('/secure')).rejects.toBeDefined();
    expect(assignSpy).toHaveBeenCalledWith('/login');
    expect(getRefreshToken()).toBeNull();
  });

  it('does not attempt a refresh for auth endpoints', async () => {
    let refreshCalled = false;
    server.use(
      rest.post(`${API}/auth/refresh`, (req, res, ctx) => {
        refreshCalled = true;
        return res(ctx.json({ data: {} }));
      }),
      rest.post(`${API}/auth/login`, (req, res, ctx) => res(ctx.status(401), ctx.json({ message: 'bad creds' })))
    );

    await expect(api.post('/auth/login', {})).rejects.toBeDefined();
    expect(refreshCalled).toBe(false);
  });

  it('clears the session when the refresh request itself fails', async () => {
    setRefreshToken('refresh-1');
    server.use(
      rest.get(`${API}/secure`, (req, res, ctx) => res(ctx.status(401), ctx.json({ message: 'expired' }))),
      rest.post(`${API}/auth/refresh`, (req, res, ctx) => res(ctx.status(401), ctx.json({ message: 'refresh dead' })))
    );

    await expect(api.get('/secure')).rejects.toBeDefined();
    expect(getRefreshToken()).toBeNull();
    expect(assignSpy).toHaveBeenCalledWith('/login');
  });
});
