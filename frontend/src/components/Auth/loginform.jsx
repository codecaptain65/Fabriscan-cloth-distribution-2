import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { tokens } from '../../styles/tokens';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

export const LoginForm = ({ onSuccess }) => {
  const { login, loading, error, clearError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');

  const validateForm = () => {
    if (!email.trim()) {
      setFormError('Email is required');
      return false;
    }
    if (!password) {
      setFormError('Password is required');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    clearError();

    if (!validateForm()) return;

    try {
      await login(email, password);
      onSuccess?.();
    } catch (err) {
      setFormError(err.message || 'Login failed');
    }
  };

  const displayError = formError || error;

  return (
    <form onSubmit={handleSubmit}>
      {displayError && (
        <div
          style={{
            backgroundColor: `${tokens.colors.error}20`,
            color: tokens.colors.error,
            padding: tokens.spacing.md,
            borderRadius: tokens.borderRadius.md,
            marginBottom: tokens.spacing.lg,
            fontSize: tokens.fontSize.sm,
          }}
        >
          {displayError}
        </div>
      )}

      <Input
        type="email"
        label="Email"
        placeholder="Enter your email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />

      <Input
        type="password"
        label="Password"
        placeholder="Enter your password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />

      <Button
        type="submit"
        variant="primary"
        size="md"
        disabled={loading}
        style={{ width: '100%' }}
      >
        {loading ? 'Logging in...' : 'Login'}
      </Button>
    </form>
  );
};