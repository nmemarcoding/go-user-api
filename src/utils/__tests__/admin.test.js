import { getEmailFromAccessToken, isAdminUser } from '../admin';
import * as tokenStorage from '../../services/tokenStorage';

vi.mock('../../services/tokenStorage');

describe('admin utils', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('recognizes admin users by email', () => {
    tokenStorage.getAccessToken.mockReturnValue(null);

    expect(isAdminUser({ email: 'admin@yahoo.com' })).toBe(true);
  });

  it('recognizes admin users from the access token after refresh', () => {
    tokenStorage.getAccessToken.mockReturnValue(
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImFkbWluQHlhaG9vLmNvbSIsInRva2VuX3R5cGUiOiJhY2Nlc3MifQ.signature'
    );

    expect(getEmailFromAccessToken()).toBe('admin@yahoo.com');
    expect(isAdminUser(null)).toBe(true);
  });

  it('does not treat a regular token as admin', () => {
    tokenStorage.getAccessToken.mockReturnValue(
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6InVzZXJAZXhhbXBsZS5jb20iLCJ0b2tlbl90eXBlIjoiYWNjZXNzIn0.signature'
    );

    expect(isAdminUser({ email: 'user@example.com' })).toBe(false);
  });
});
