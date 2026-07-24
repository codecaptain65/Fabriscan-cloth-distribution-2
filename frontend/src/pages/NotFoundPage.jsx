import { Link } from 'react-router-dom';
import { tokens } from '../styles/tokens';

export const NotFoundPage = () => {
  const containerStyle = {
    minHeight: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: tokens.colors.gray[50],
    padding: tokens.spacing.lg,
  };

  const contentStyle = {
    textAlign: 'center',
    backgroundColor: tokens.colors.white,
    borderRadius: tokens.borderRadius.xl,
    padding: `${tokens.spacing.xl} ${tokens.spacing.xxl}`,
    boxShadow: tokens.shadows.lg,
    maxWidth: '540px',
    width: '100%',
  };

  const headingStyle = {
    fontSize: tokens.fontSize.xxl,
    fontWeight: tokens.fontWeight.bold,
    color: tokens.colors.gray[900],
    marginBottom: tokens.spacing.sm,
  };

  const textStyle = {
    color: tokens.colors.gray[600],
    fontSize: tokens.fontSize.base,
    marginBottom: tokens.spacing.lg,
    lineHeight: tokens.lineHeight.base,
  };

  const linkStyle = {
    display: 'inline-block',
    backgroundColor: tokens.colors.primary,
    color: tokens.colors.white,
    padding: `${tokens.spacing.sm} ${tokens.spacing.lg}`,
    borderRadius: tokens.borderRadius.md,
    textDecoration: 'none',
    fontWeight: tokens.fontWeight.semibold,
  };

  return (
    <div style={containerStyle}>
      <div style={contentStyle}>
        <h1 style={headingStyle}>404 — Page not found</h1>
        <p style={textStyle}>
          The page you are looking for does not exist. Please use the navigation below to continue.
        </p>
        <Link to="/" style={linkStyle}>
          Go Home
        </Link>
      </div>
    </div>
  );
};
