import { classNames } from './classNames';

describe('classNames', () => {
  it('should combine multiple strings', () => {
    expect(classNames('btn', 'btn-primary')).toBe('btn btn-primary');
  });

  it('should filter out falsy values', () => {
    expect(classNames('btn', false, 'btn-primary', null, undefined)).toBe(
      'btn btn-primary'
    );
  });

  it('should handle empty strings', () => {
    expect(classNames('btn', '', 'btn-primary')).toBe('btn btn-primary');
  });

  it('should return empty string when all values are falsy', () => {
    expect(classNames(false, null, undefined, '')).toBe('');
  });

  it('should handle single string', () => {
    expect(classNames('btn')).toBe('btn');
  });

  it('should handle no arguments', () => {
    expect(classNames()).toBe('');
  });

  it('should handle zero as falsy', () => {
    expect(classNames('btn', 0, 'active')).toBe('btn active');
  });

  it('should handle conditional classes', () => {
    const isActive = true;
    const isDisabled = false;
    expect(classNames('btn', isActive && 'active', isDisabled && 'disabled')).toBe(
      'btn active'
    );
  });
});
