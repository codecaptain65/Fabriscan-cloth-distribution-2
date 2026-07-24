import { tokens } from '../../styles/tokens';

export const Modal = ({ isOpen, title, children, onClose }) => {
  if (!isOpen) {
    return null;
  }

  const overlayStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: tokens.spacing.lg,
    zIndex: 999,
  };

  const contentStyle = {
    width: '100%',
    maxWidth: '560px',
    backgroundColor: tokens.colors.white,
    borderRadius: tokens.borderRadius.xl,
    padding: tokens.spacing.xl,
    boxShadow: tokens.shadows.xl,
    position: 'relative',
  };

  const headerStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: tokens.spacing.lg,
  };

  const titleStyle = {
    margin: 0,
    fontSize: tokens.fontSize.xl,
    fontWeight: tokens.fontWeight.bold,
    color: tokens.colors.gray[900],
  };

  const closeButtonStyle = {
    background: 'transparent',
    border: 'none',
    fontSize: tokens.fontSize.lg,
    cursor: 'pointer',
    color: tokens.colors.gray[600],
  };

  return (
    <div style={overlayStyle} onClick={onClose}>
      <div
        style={contentStyle}
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div style={headerStyle}>
          <h2 id="modal-title" style={titleStyle}>
            {title}
          </h2>
          <button type="button" style={closeButtonStyle} onClick={onClose}>
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};
