import { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { tokens } from '../../styles/tokens';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';

export const DepositHistory = () => {
  const [deposits, setDeposits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDeposits = async () => {
      try {
        setLoading(true);
        const response = await api.get('/deposits/me');
        // Note: Changed to response.data assuming standard Axios/API structure
        setDeposits(response.data || response); 
        setError('');
      } catch (err) {
        setError(err.message || 'Failed to fetch deposit history');
      } finally {
        setLoading(false);
      }
    };

    fetchDeposits();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: tokens.spacing.xl }}>
          <p style={{ color: tokens.colors.gray[500] }}>Loading deposit history...</p>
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

  if (!Array.isArray(deposits) || deposits.length === 0) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: tokens.spacing.xl }}>
          <p style={{ color: tokens.colors.gray[500] }}>No deposits yet. Make your first deposit!</p>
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
        Deposit History
      </h2>

      <div style={{ overflowX: 'auto' }}>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>Deposit Barcode</th>
              <th style={thStyle}>Bin Location</th>
              <th style={thStyle}>Items</th>
              <th style={thStyle}>Weight (kg)</th>
              <th style={thStyle}>Type</th>
              <th style={thStyle}>Date</th>
            </tr>
          </thead>
          <tbody>
            {deposits.map((deposit) => (
              <tr key={deposit.id}>
                <td style={tdStyle}>
                  <Badge variant="primary" size="sm">
                    {deposit.barcode}
                  </Badge>
                </td>
                <td style={tdStyle}>{deposit.bin?.location || 'N/A'}</td>
                <td style={tdStyle}>{deposit.itemCount || '-'}</td>
                <td style={tdStyle}>{deposit.estimatedWeight || '-'}</td>
                <td style={tdStyle}>{deposit.clothingType || '-'}</td>
                <td style={tdStyle}>{formatDate(deposit.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div
        style={{
          marginTop: tokens.spacing.lg,
          padding: stylesTokens.spacing.lg, // fallback safety
          borderTop: `1px solid ${tokens.colors.gray[200]}`,
          fontSize: tokens.fontSize.sm,
          color: tokens.colors.gray[600],
          textAlign: 'center',
        }}
      >
        Total deposits: {deposits.length}
      </div>
    </Card>
  );
};