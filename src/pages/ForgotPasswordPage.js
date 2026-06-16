import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/forms/Input';
import InlineError from '../components/feedback/InlineError';
import SuccessState from '../components/feedback/SuccessState';
import { forgotPassword } from '../services/auth';
import { getApiErrorMessage } from '../utils/apiError';

function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFieldError('');
    setErrorMessage('');
    setSuccessMessage('');

    if (!email.trim()) {
      setFieldError('Email is required');
      return;
    }

    setIsSubmitting(true);

    try {
      await forgotPassword({ email: email.trim() });
      setSuccessMessage('If the account exists, a reset link has been sent to the email address.');
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card
      title="Forgot Password"
      subtitle="Enter your email and we’ll send reset instructions."
      className="animate-fadeUp"
      contentClassName="space-y-5"
    >
      {successMessage ? <SuccessState message={successMessage} /> : null}
      {errorMessage ? <InlineError message={errorMessage} /> : null}
      {!successMessage ? (
        <form className="space-y-4" onSubmit={handleSubmit}>
          <Input
            id="forgot-password-email"
            type="email"
            label="Email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={fieldError}
          />
          <Button type="submit" fullWidth loading={isSubmitting}>
            Send reset link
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

export default ForgotPasswordPage;
