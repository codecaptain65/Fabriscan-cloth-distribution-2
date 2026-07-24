import { tokens } from '../../styles/tokens';

export const Input = ({
  type = 'text',
  placeholder = '',
  value,
  onChange,
  disabled = false,
  error = '',
  label = '',
  name = '',
  required = false,
  ...props
}) => {
  const containerStyle = {
    display: 'flex',
    flexDirection: 'column',
    marginBottom: tokens.spacing.md,
  };

  const labelStyle = {
    marginBottom: tokens.spacing.sm,
    fontSize: tokens.fontSize.sm,
    fontWeight: tokens.fontWeight.medium,
    color: tokens.colors.gray[700],
  };

  const inputStyle = {
    padding: `${tokens.spacing.md} ${tokens.spacing.md}`,
    fontSize: tokens.fontSize.base,
    border: `1px solid ${error ? tokens.colors.error : tokens.colors.gray[300]}`,
    borderRadius: tokens.borderRadius.md,
    backgroundColor: disabled ? tokens.colors.gray[100] : tokens.colors.white,
    color: tokens.colors.gray[900],
    cursor: disabled ? 'not-allowed' : 'text',
    transition: `border-color ${tokens.transitions.fast}`,
    outline: 'none',
  };

  const errorStyle = {
    marginTop: tokens.spacing.xs,
    fontSize: tokens.fontSize.sm,
    color: tokens.colors.error,
  };

  return (
    <div style={containerStyle}>
      {label && (
        <label style={labelStyle}>
          {label}
          {required && <span style={{ color: tokens.colors.error }}> *</span>}
        </label>
      )}
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        disabled={disabled}
        name={name}
        style={inputStyle}
        {...props}
      />
      {error && <span style={errorStyle}>{error}</span>}
    </div>
  );
};