import { tokens } from '../../styles/tokens';

export const Badge = ({ children, variant = 'default', size = 'md', className = '', ...props }) => {
  const variants = {
    default: {
      backgroundColor: tokens.colors.gray[200],
      color: tokens.colors.gray[900],
    },
    primary: {
      backgroundColor: tokens.colors.primary,
      color: tokens.colors.white,
    },
    success: {
      backgroundColor: tokens.colors.success,
      color: tokens.colors.white,
    },
    error: {
      backgroundColor: tokens.colors.error,
      color: tokens.colors.white,
    },
    warning: {
      backgroundColor: tokens.colors.warning,
      color: tokens.colors.white,
    },
  };

  const sizes = {
    sm: {
      padding: `${tokens.spacing.xs} ${tokens.spacing.sm}`,
      fontSize: tokens.fontSize.xs,
    },
    md: {
      padding: `${tokens.spacing.sm} ${tokens.spacing.md}`,
      fontSize: tokens.fontSize.sm,
    },
    lg: {
      padding: `${tokens.spacing.sm} ${tokens.spacing.lg}`,
      fontSize: tokens.fontSize.base,
    },
  };

  const badgeStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tokens.borderRadius.full,
    fontWeight: tokens.fontWeight.semibold,
    whiteSpace: 'nowrap',
    ...variants[variant],
    ...sizes[size],
  };

  return (
    <span style={badgeStyle} className={className} {...props}>
      {children}
    </span>
  );
};
