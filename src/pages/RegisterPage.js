import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/forms/Input';
import PasswordInput from '../components/forms/PasswordInput';
import InlineError from '../components/feedback/InlineError';
import SuccessState from '../components/feedback/SuccessState';
import { register } from '../services/auth';
import { getApiErrorDetails, getApiErrorMessage } from '../utils/apiError';
import useAuthStore from '../store/authStore';

function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const sessionStatus = useAuthStore((state) => state.sessionStatus);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const initialEmail = useMemo(() => location.state?.email || '', [location.state]);

  useEffect(() => {
    if (initialEmail) {
      setFormData((current) => ({ ...current, email: initialEmail }));
    }
  }, [initialEmail]);

  useEffect(() => {
    if (sessionStatus === 'authenticated' && isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate, sessionStatus]);

  const updateField = (field) => (event) => {
    setFormData((current) => ({ ...current, [field]: event.target.value }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!formData.email.trim()) {
      nextErrors.email = 'Email is required';
    }

    if (!formData.password.trim()) {
      nextErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters';
    }

    if (!formData.confirmPassword.trim()) {
      nextErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.confirmPassword !== formData.password) {
      nextErrors.confirmPassword = 'Passwords do not match';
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
      await register({
        email: formData.email.trim(),
        password: formData.password,
      });

      setSuccessMessage('Account created successfully. Redirecting you to login.');
      navigate('/login', {
        replace: true,
        state: {
          message: 'Account created successfully. Please log in.',
          email: formData.email.trim(),
        },
      });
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
      title="Register"
      subtitle="Create your account to start tracking your workouts."
      className="animate-fadeUp"
      contentClassName="space-y-5"
    >
      {location.state?.message ? <SuccessState message={location.state.message} /> : null}
      {successMessage ? <SuccessState message={successMessage} /> : null}
      {errorMessage ? <InlineError message={errorMessage} /> : null}
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Input
          id="register-email"
          type="email"
          label="Email"
          autoComplete="email"
          placeholder="you@example.com"
          value={formData.email}
          onChange={updateField('email')}
          error={fieldErrors.email}
        />
        <PasswordInput
          id="register-password"
          label="Password"
          placeholder="Create a password"
          value={formData.password}
          onChange={updateField('password')}
          error={fieldErrors.password}
        />
        <PasswordInput
          id="register-confirm-password"
          label="Confirm Password"
          placeholder="Confirm your password"
          value={formData.confirmPassword}
          onChange={updateField('confirmPassword')}
          error={fieldErrors.confirmPassword}
        />
        <Button type="submit" fullWidth loading={isSubmitting}>
          Create account
        </Button>
      </form>
      <div className="text-center text-sm">
        <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
          Already have an account? Login
        </Link>
      </div>
    </Card>
  );
}

export default RegisterPage;
