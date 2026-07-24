import { tokens } from '../../styles/tokens';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  type = 'button',
  onClick,
  className = '',
  ...props
}) => {
  const variants = {
    primary: {
      backgroundColor: tokens.colors.primary,
      color: tokens.colors.white,
      border: 'none',
    },
    secondary: {
      backgroundColor: tokens.colors.gray[100],
      color: tokens.colors.gray[900],
      border: `1px solid ${tokens.colors.gray[300]}`,
    },
    danger: {
      backgroundColor: tokens.colors.error,
      color: tokens.colors.white,
      border: 'none',
    },
  };

  const sizes = {
    sm: {
      padding: `${tokens.spacing.sm} ${tokens.spacing.md}`,
      fontSize: tokens.fontSize.sm,
    },
    md: {
      padding: `${tokens.spacing.md} ${tokens.spacing.lg}`,
      fontSize: tokens.fontSize.base,
    },
    lg: {
      padding: `${tokens.spacing.lg} ${tokens.spacing.xl}`,
      fontSize: tokens.fontSize.lg,
    },
  };

  const buttonStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tokens.borderRadius.md,
    fontWeight: tokens.fontWeight.semibold,
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.65 : 1,
    transition: `background-color ${tokens.transitions.fast}, border-color ${tokens.transitions.fast}, transform ${tokens.transitions.fast}`,
    ...variants[variant],
    ...sizes[size],
  };

  return (
    <button
      type={type}
      style={buttonStyle}
      disabled={disabled}
      onClick={onClick}
      className={className}
      {...props}
    >
      {children}
    </button>
  );
};
