import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Checkbox from '../components/forms/Checkbox';
import Input from '../components/forms/Input';
import PasswordInput from '../components/forms/PasswordInput';
import InlineError from '../components/feedback/InlineError';
import SuccessState from '../components/feedback/SuccessState';
import { login } from '../services/auth';
import { getApiErrorMessage } from '../utils/apiError';
import useAuthStore from '../store/authStore';
import { isAdminUser } from '../utils/admin';

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const sessionStatus = useAuthStore((state) => state.sessionStatus);
  const setSession = useAuthStore((state) => state.setSession);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: true,
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (location.state?.email) {
      setFormData((current) => ({ ...current, email: location.state.email }));
    }

    if (sessionStatus === 'authenticated' && isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, location.state, navigate, sessionStatus]);

  const updateField = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setFormData((current) => ({ ...current, [field]: value }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!formData.email.trim()) {
      nextErrors.email = 'Email is required';
    }

    if (!formData.password.trim()) {
      nextErrors.password = 'Password is required';
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const data = await login({
        email: formData.email.trim(),
        password: formData.password,
      });

      setSession({
        user: data?.user ?? null,
        accessToken: data?.token,
        refreshToken: data?.refresh_token,
      });

      const redirectTo = isAdminUser(data?.user) ? '/admin' : location.state?.from?.pathname || '/';
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card
      title="Login"
      subtitle="Welcome back. Sign in to continue your workout plan."
      className="animate-fadeUp"
      contentClassName="space-y-5"
    >
      {location.state?.message ? <SuccessState message={location.state.message} /> : null}
      {errorMessage ? <InlineError message={errorMessage} /> : null}
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Input
          id="login-email"
          type="email"
          label="Email"
          autoComplete="email"
          placeholder="you@example.com"
          value={formData.email}
          onChange={updateField('email')}
          error={fieldErrors.email}
        />
        <PasswordInput
          id="login-password"
          label="Password"
          placeholder="Enter your password"
          value={formData.password}
          onChange={updateField('password')}
          error={fieldErrors.password}
        />
        <Checkbox
          id="login-remember-me"
          label="Remember me"
          helperText="Keep me signed in on this device."
          checked={formData.rememberMe}
          onChange={updateField('rememberMe')}
        />
        <Button type="submit" fullWidth loading={isSubmitting}>
          Login
        </Button>
      </form>
      <div className="flex items-center justify-between gap-3 text-sm">
        <Link to="/forgot-password" className="font-semibold text-brand-600 hover:text-brand-700">
          Forgot password?
        </Link>
        <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700">
          Register
        </Link>
      </div>
    </Card>
  );
}

export default LoginPage;
