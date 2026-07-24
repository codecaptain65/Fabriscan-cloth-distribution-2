import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { tokens } from '../styles/tokens';
import { Card } from '../components/ui/Card';
import { LoginForm } from '../components/Auth/LoginForm';

export const LoginPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    navigate('/dashboard');
    return null;
  }

  const containerStyle = {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    backgroundColor: tokens.colors.gray[50],
    padding: tokens.spacing.md,
  };

  const cardWrapperStyle = {
    width: '100%',
    maxWidth: '400px',
  };

  const headingStyle = {
    fontSize: tokens.fontSize.xxl,
    fontWeight: tokens.fontWeight.bold,
    color: tokens.colors.gray[900],
    marginBottom: tokens.spacing.md,
    textAlign: 'center',
  };

  const linkContainerStyle = {
    marginTop: tokens.spacing.lg,
    textAlign: 'center',
    fontSize: tokens.fontSize.sm,
  };

  const linkStyle = {
    color: tokens.colors.primary,
    textDecoration: 'none',
    fontWeight: tokens.fontWeight.semibold,
    cursor: 'pointer',
  };

  return (
    <div style={containerStyle}>
      <div style={cardWrapperStyle}>
        <Card>
          <h1 style={headingStyle}>Login</h1>
          <LoginForm
            onSuccess={() => navigate('/dashboard')}
          />
          <div style={linkContainerStyle}>
            Don't have an account?{' '}
            <Link to="/signup" style={linkStyle}>
              Sign up
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};