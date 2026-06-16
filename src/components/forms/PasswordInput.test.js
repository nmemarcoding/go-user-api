import { render, screen } from '@testing-library/react';
import PasswordInput from './PasswordInput';

describe('PasswordInput', () => {
  it('renders a password-type input via the shared Input', () => {
    render(<PasswordInput id="pw" label="Password" value="" onChange={() => {}} />);
    const field = screen.getByLabelText('Password');
    expect(field).toHaveAttribute('type', 'password');
  });
});
