import { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { tokens } from '../../styles/tokens';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { ApprovalPanel } from './ApprovalPanel';

export const PendingCollections = () => {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCollections = async () => {
    try {
      setLoading(true);
      const response = await api.get('/collections/pending');
      setCollections(response);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to load pending collections');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollections();
  }, []);

  const handleApprove = async (id, comment) => {
    await api.patch(`/collections/${id}/approve`, { reviewComment: comment });
    await fetchCollections();
  };

  const handleDispute = async (id, comment) => {
    await api.patch(`/collections/${id}/dispute`, { reviewComment: comment });
    await fetchCollections();
  };

  if (loading) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: tokens.spacing.xl }}>
          <p style={{ color: tokens.colors.gray[500] }}>Loading pending collections...</p>
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <div
          style={{
            backgroundColor: `${tokens.colors.error}20`,
            color: tokens.colors.error,
            padding: tokens.spacing.md,
            borderRadius: tokens.borderRadius.md,
            fontSize: tokens.fontSize.sm,
          }}
        >
          {error}
        </div>
      </Card>
    );
  }

  if (collections.length === 0) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: tokens.spacing.xl }}>
          <Badge variant="success" size="md">
            No pending collections
          </Badge>
        </div>
      </Card>
    );
  }

  return (
    <div>
      <h2
        style={{
          fontSize: tokens.fontSize.xl,
          fontWeight: tokens.fontWeight.bold,
          color: tokens.colors.gray[900],
          marginBottom: tokens.spacing.lg,
        }}
      >
        Pending Collections
      </h2>
      {collections.map((collection) => (
        <ApprovalPanel
          key={collection.id}
          collection={collection}
          onApprove={(comment) => handleApprove(collection.id, comment)}
          onDispute={(comment) => handleDispute(collection.id, comment)}
        />
      ))}
    </div>
  );
};
