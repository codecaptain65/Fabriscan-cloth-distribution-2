import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { tokens } from '../../styles/tokens';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

export const SignUpForm = ({ onSuccess }) => {
  const { signup, loading, error, clearError } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formError, setFormError] = useState('');

  const validateForm = () => {
    if (!name.trim()) {
      setFormError('Name is required');
      return false;
    }
    if (!email.trim()) {
      setFormError('Email is required');
      return false;
    }
    if (!password) {
      setFormError('Password is required');
      return false;
    }
    if (password.length < 6) {
      setFormError('Password must be at least 6 characters');
      return false;
    }
    if (password !== confirmPassword) {
      setFormError('Passwords do not match');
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
      await signup(email, password, name);
      onSuccess?.();
    } catch (err) {
      setFormError(err.message || 'Sign up failed');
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
        type="text"
        label="Full Name"
        placeholder="Enter your full name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />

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

      <Input
        type="password"
        label="Confirm Password"
        placeholder="Confirm your password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        required
      />

      <Button
        type="submit"
        variant="primary"
        size="md"
        disabled={loading}
        style={{ width: '100%' }}
      >
        {loading ? 'Signing up...' : 'Sign Up'}
      </Button>
    </form>
  );
};