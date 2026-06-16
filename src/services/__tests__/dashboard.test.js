import { API, rest } from '../../mocks/handlers';
import { server } from '../../mocks/server';
import { getDashboard, getDashboardWithMeta } from '../dashboard';

describe('dashboard service', () => {
  it('getDashboard returns the unwrapped payload', async () => {
    server.use(rest.get(`${API}/dashboard`, (req, res, ctx) => res(ctx.json({ data: { streak: 3 } }))));
    expect(await getDashboard()).toEqual({ streak: 3 });
  });

  it('getDashboardWithMeta returns the payload plus a server date', async () => {
    server.use(
      rest.get(`${API}/dashboard`, (req, res, ctx) =>
        res(ctx.set('Date', 'Mon, 15 Jun 2026 10:00:00 GMT'), ctx.json({ data: { streak: 3 } }))
      )
    );
    const result = await getDashboardWithMeta();
    expect(result.data).toEqual({ streak: 3 });
    expect(result).toHaveProperty('serverDate');
  });
});
