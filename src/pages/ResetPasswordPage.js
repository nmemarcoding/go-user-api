import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/forms/Input';
import PasswordInput from '../components/forms/PasswordInput';
import InlineError from '../components/feedback/InlineError';
import SuccessState from '../components/feedback/SuccessState';
import { resetPassword } from '../services/auth';
import { getApiErrorDetails, getApiErrorMessage } from '../utils/apiError';

function ResetPasswordPage() {
  const location = useLocation();
  const queryToken = new URLSearchParams(location.search).get('token') || '';

  const [formData, setFormData] = useState({
    token: queryToken,
    password: '',
    passwordConfirmation: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (queryToken) {
      setFormData((current) => ({ ...current, token: queryToken }));
    }
  }, [queryToken]);

  const updateField = (field) => (event) => {
    setFormData((current) => ({ ...current, [field]: event.target.value }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!formData.token.trim()) {
      nextErrors.token = 'Reset token is required';
    }

    if (!formData.password.trim()) {
      nextErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters';
    }

    if (!formData.passwordConfirmation.trim()) {
      nextErrors.passwordConfirmation = 'Please confirm your password';
    } else if (formData.passwordConfirmation !== formData.password) {
      nextErrors.passwordConfirmation = 'Passwords do not match';
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);

    try {
      await resetPassword({
        token: formData.token.trim(),
        password: formData.password,
        password_confirmation: formData.passwordConfirmation,
      });
      setSuccessMessage('Your password has been reset successfully. You can now log in.');
    } catch (error) {
      const details = getApiErrorDetails(error);
      setErrorMessage(getApiErrorMessage(error));
      setFieldErrors(
        Object.fromEntries(
          Object.entries(details.errors || {}).map(([key, value]) => [key, value?.[0] || ''])
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card
      title="Reset Password"
      subtitle="Choose a new password to finish account recovery."
      className="animate-fadeUp"
      contentClassName="space-y-5"
    >
      {successMessage ? <SuccessState message={successMessage} /> : null}
      {errorMessage ? <InlineError message={errorMessage} /> : null}
      {!successMessage ? (
        <form className="space-y-4" onSubmit={handleSubmit}>
          <Input
            id="reset-password-token"
            label="Reset Token"
            placeholder="Paste your token here"
            value={formData.token}
            onChange={updateField('token')}
            error={fieldErrors.token}
          />
          <PasswordInput
            id="reset-password"
            label="New Password"
            placeholder="Create a new password"
            value={formData.password}
            onChange={updateField('password')}
            error={fieldErrors.password}
          />
          <PasswordInput
            id="reset-password-confirmation"
            label="Confirm Password"
            placeholder="Confirm your new password"
            value={formData.passwordConfirmation}
            onChange={updateField('passwordConfirmation')}
            error={fieldErrors.passwordConfirmation}
          />
          <Button type="submit" fullWidth loading={isSubmitting}>
            Reset password
          </Button>
        </form>
      ) : null}
      <div className="text-center text-sm">
        <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
          Back to login
        </Link>
      </div>
    </Card>
  );
}

export default ResetPasswordPage;
