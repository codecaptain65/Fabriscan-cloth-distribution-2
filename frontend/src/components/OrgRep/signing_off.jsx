import { useState } from 'react';
import { api } from '../../services/api';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { tokens } from '../../styles/tokens';

export const SignOffForm = ({ distribution, onSignedOff }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSignOff = async () => {
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await api.distributions.signOff(distribution.id);
      setSuccess('Receipt confirmed successfully');
      onSignedOff?.();
    } catch (err) {
      setError(err.message || 'Unable to confirm receipt');
    } finally {
      setLoading(false);
    }
  };

  if (distribution.status === 'signed_off') {
    return <Badge variant="success">Signed off</Badge>;
  }

  return (
    <div style={{ marginTop: tokens.spacing.md }}>
      {error && (
        <div
          style={{
            backgroundColor: `${tokens.colors.error}20`,
            color: tokens.colors.error,
            padding: tokens.spacing.sm,
            borderRadius: tokens.borderRadius.md,
            marginBottom: tokens.spacing.sm,
            fontSize: tokens.fontSize.sm,
          }}
        >
          {error}
        </div>
      )}
      {success && (
        <div
          style={{
            backgroundColor: `${tokens.colors.success}20`,
            color: tokens.colors.success,
            padding: tokens.spacing.sm,
            borderRadius: tokens.borderRadius.md,
            marginBottom: tokens.spacing.sm,
            fontSize: tokens.fontSize.sm,
          }}
        >
          {success}
        </div>
      )}
      <Button type="button" variant="primary" size="sm" disabled={loading} onClick={handleSignOff}>
        {loading ? 'Confirming…' : 'Confirm Receipt'}
      </Button>
    </div>
  );
};
