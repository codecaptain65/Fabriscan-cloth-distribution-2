import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { SignOffForm } from './SignOffForm';
import { tokens } from '../../styles/tokens';

export const AssignedItems = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAssignments = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.distributions.myAssignments();
      setAssignments(response);
    } catch (err) {
      setError(err.message || 'Unable to load assigned items');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssignments();
  }, []);

  return (
    <div style={{ padding: tokens.spacing.lg, minHeight: '100vh', backgroundColor: tokens.colors.gray[50] }}>
      <h2
        style={{
          fontSize: tokens.fontSize.xl,
          fontWeight: tokens.fontWeight.bold,
          color: tokens.colors.gray[900],
          marginBottom: tokens.spacing.lg,
        }}
      >
        Assigned Delivery Items
      </h2>

      {loading && <p>Loading your assigned items…</p>}
      {error && (
        <div
          style={{
            backgroundColor: `${tokens.colors.error}20`,
            color: tokens.colors.error,
            padding: tokens.spacing.md,
            borderRadius: tokens.borderRadius.md,
            marginBottom: tokens.spacing.lg,
            fontSize: tokens.fontSize.sm,
          }}
        >
          {error}
        </div>
      )}

      {!loading && assignments.length === 0 && <p>No assigned distributions available.</p>}

      <div style={{ display: 'grid', gap: tokens.spacing.lg }}>
        {assignments.map((assignment) => (
          <Card key={assignment.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: tokens.spacing.md }}>
              <div>
                <h3 style={{ margin: 0, fontSize: tokens.fontSize.lg, color: tokens.colors.gray[900] }}>
                  Distribution {assignment.id.slice(0, 8)}
                </h3>
                <p style={{ color: tokens.colors.gray[600], margin: `${tokens.spacing.sm} 0` }}>
                  Assigned on {new Date(assignment.assignedAt).toLocaleString()}
                </p>
              </div>
              <Badge variant={assignment.status === 'signed_off' ? 'success' : 'primary'}>
                {assignment.status.replace('_', ' ')}
              </Badge>
            </div>

            <div style={{ marginTop: tokens.spacing.md, lineHeight: 1.6 }}>
              <p>
                <strong>Inventory ID:</strong> {assignment.inventory?.id || 'Unknown'}
              </p>
              <p>
                <strong>Inventory Status:</strong> {assignment.inventory?.status || 'Unknown'}
              </p>
              <p>
                <strong>Organisation Email:</strong> {assignment.orgRepEmail}
              </p>
              {assignment.signedOffAt && (
                <p>
                  <strong>Signed Off At:</strong> {new Date(assignment.signedOffAt).toLocaleString()}
                </p>
              )}
            </div>

            <SignOffForm distribution={assignment} onSignedOff={loadAssignments} />
          </Card>
        ))}
      </div>
    </div>
  );
};
