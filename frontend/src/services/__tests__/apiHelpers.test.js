import { getResponseData, getResponseMessage } from '../apiHelpers';

describe('apiHelpers', () => {
  it('getResponseData reads response.data.data', () => {
    expect(getResponseData({ data: { data: { a: 1 } } })).toEqual({ a: 1 });
  });

  it('getResponseData returns null when missing', () => {
    expect(getResponseData(undefined)).toBeNull();
    expect(getResponseData({ data: {} })).toBeNull();
  });

  it('getResponseMessage reads response.data.message', () => {
    expect(getResponseMessage({ data: { message: 'hi' } })).toBe('hi');
  });

  it('getResponseMessage falls back to an empty string', () => {
    expect(getResponseMessage({})).toBe('');
    expect(getResponseMessage({ data: {} })).toBe('');
  });
});
