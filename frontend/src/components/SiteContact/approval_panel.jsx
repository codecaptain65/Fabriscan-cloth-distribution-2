import { useState } from 'react';
import { tokens } from '../../styles/tokens';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';

export const ApprovalPanel = ({ collection, onApprove, onDispute }) => {
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleAction = async (action) => {
    setError('');
    setMessage('');
    setLoading(true);

    try {
      if (action === 'approve') {
        await onApprove(comment);
        setMessage('Collection approved');
      } else {
        await onDispute(comment);
        setMessage('Collection disputed');
      }
      setComment('');
    } catch (err) {
      setError(err.message || 'Action failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card style={{ marginBottom: tokens.spacing.lg }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: tokens.spacing.lg, marginBottom: tokens.spacing.md }}>
        <div>
          <div style={{ fontSize: tokens.fontSize.lg, fontWeight: tokens.fontWeight.semibold, color: tokens.colors.gray[900], marginBottom: tokens.spacing.xs }}>
            Collection {collection.id}
          </div>
          <div style={{ color: tokens.colors.gray[600], fontSize: tokens.fontSize.sm }}>
            Bin: {collection.bin?.barcode || '-'} — {collection.bin?.location || 'Unknown location'}
          </div>
        </div>
        <Badge variant="warning" size="md">
          Pending review
        </Badge>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: tokens.spacing.md, marginBottom: tokens.spacing.md }}>
        <div style={{ color: tokens.colors.gray[700], fontSize: tokens.fontSize.sm }}>
          <strong>Items:</strong> {collection.itemCount || '-'}
        </div>
        <div style={{ color: tokens.colors.gray[700], fontSize: tokens.fontSize.sm }}>
          <strong>Weight:</strong> {collection.estimatedWeight || '-'} kg
        </div>
        <div style={{ color: tokens.colors.gray[700], fontSize: tokens.fontSize.sm }}>
          <strong>Type:</strong> {collection.clothingType || '-' }
        </div>
      </div>

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Optional review comment"
        rows={3}
        style={{
          width: '100%',
          borderRadius: tokens.borderRadius.md,
          border: `1px solid ${tokens.colors.gray[300]}`,
          padding: tokens.spacing.md,
          fontSize: tokens.fontSize.base,
          resize: 'vertical',
          marginBottom: tokens.spacing.md,
        }}
      />

      {error && (
        <div
          style={{
            backgroundColor: `${tokens.colors.error}20`,
            color: tokens.colors.error,
            padding: tokens.spacing.sm,
            borderRadius: tokens.borderRadius.sm,
            marginBottom: tokens.spacing.md,
            fontSize: tokens.fontSize.sm,
          }}
        >
          {error}
        </div>
      )}

      {message && (
        <div
          style={{
            backgroundColor: `${tokens.colors.success}20`,
            color: tokens.colors.success,
            padding: tokens.spacing.sm,
            borderRadius: tokens.borderRadius.sm,
            marginBottom: tokens.spacing.md,
            fontSize: tokens.fontSize.sm,
          }}
        >
          {message}
        </div>
      )}

      <div style={{ display: 'flex', gap: tokens.spacing.md, flexWrap: 'wrap' }}>
        <Button type="button" variant="primary" size="md" disabled={loading} onClick={() => handleAction('approve')}>
          Approve
        </Button>
        <Button type="button" variant="danger" size="md" disabled={loading} onClick={() => handleAction('dispute')}>
          Dispute
        </Button>
      </div>
    </Card>
  );
};
