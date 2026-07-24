import { tokens } from '../../styles/tokens';

export const Card = ({ children, className = '', ...props }) => {
  const cardStyle = {
    backgroundColor: tokens.colors.white,
    borderRadius: tokens.borderRadius.lg,
    padding: tokens.spacing.xl,
    boxShadow: tokens.shadows.md,
    border: `1px solid ${tokens.colors.gray[200]}`,
  };

  return (
    <div style={cardStyle} className={className} {...props}>
      {children}
    </div>
  );
};
