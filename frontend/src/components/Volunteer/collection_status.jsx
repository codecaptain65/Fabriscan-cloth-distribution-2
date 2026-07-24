import { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { tokens } from '../../styles/tokens';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';

export const CollectionStatus = () => {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCollections = async () => {
      try {
        setLoading(true);
        const response = await api.get('/collections/me');
        setCollections(response);
        setError('');
      } catch (err) {
        setError(err.message || 'Unable to load collection status');
      } finally {
        setLoading(false);
      }
    };

    fetchCollections();
  }, []);

  const formatDate = (value) => {
    if (!value) {
      return '-';
    }

    return new Date(value).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatus = (collection) => {
    if (collection.siteContactApproved) {
      return { label: 'Approved', variant: 'success' };
    }

    if (collection.reviewedAt) {
      return { label: 'Disputed', variant: 'error' };
    }

    return { label: 'Pending', variant: 'warning' };
  };

  if (loading) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: tokens.spacing.xl }}>
          <p style={{ color: tokens.colors.gray[500] }}>Loading collection status...</p>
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
          <p style={{ color: tokens.colors.gray[500] }}>No collections logged yet.</p>
        </div>
      </Card>
    );
  }

  const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse',
    marginTop: tokens.spacing.md,
  };

  const thStyle = {
    backgroundColor: tokens.colors.gray[100],
    padding: tokens.spacing.md,
    textAlign: 'left',
    fontWeight: tokens.fontWeight.semibold,
    fontSize: tokens.fontSize.sm,
    color: tokens.colors.gray[900],
    borderBottom: `1px solid ${tokens.colors.gray[300]}`,
  };

  const tdStyle = {
    padding: tokens.spacing.md,
    borderBottom: `1px solid ${tokens.colors.gray[200]}`,
    fontSize: tokens.fontSize.sm,
    color: tokens.colors.gray[800],
    verticalAlign: 'top',
  };

  return (
    <Card>
      <h2
        style={{
          fontSize: tokens.fontSize.xl,
          fontWeight: tokens.fontWeight.bold,
          marginBottom: tokens.spacing.lg,
          color: tokens.colors.gray[900],
        }}
      >
        My Collection Status
      </h2>

      <div style={{ overflowX: 'auto' }}>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>Collection ID</th>
              <th style={thStyle}>Bin</th>
              <th style={thStyle}>Status</th>
              <th style={thStyle}>Items</th>
              <th style={thStyle}>Weight</th>
              <th style={thStyle}>Reviewed</th>
            </tr>
          </thead>
          <tbody>
            {collections.map((collection) => {
              const status = getStatus(collection);
              return (
                <tr key={collection.id}>
                  <td style={tdStyle}>{collection.id}</td>
                  <td style={tdStyle}>{collection.bin?.location || collection.bin?.barcode || '-'}</td>
                  <td style={tdStyle}>
                    <Badge variant={status.variant} size="sm">
                      {status.label}
                    </Badge>
                  </td>
                  <td style={tdStyle}>{collection.itemCount || '-'}</td>
                  <td style={tdStyle}>{collection.estimatedWeight || '-'}</td>
                  <td style={tdStyle}>{formatDate(collection.reviewedAt)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
};
