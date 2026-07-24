import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { tokens } from '../../styles/tokens';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';

export const DistributionForm = () => {
  const [organisations, setOrganisations] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [selectedOrg, setSelectedOrg] = useState('');
  const [selectedInventory, setSelectedInventory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const loadData = async () => {
      setLoadingData(true);
      setError('');

      try {
        const [orgs, inventoryItems] = await Promise.all([
          api.orgs.list(),
          api.inventory.list(),
        ]);

        setOrganisations(orgs);
        setInventory(inventoryItems);
      } catch (err) {
        setError(err.message || 'Unable to load organisations or inventory');
      } finally {
        setLoadingData(false);
      }
    };

    loadData();
  }, []);

  const toggleInventory = (inventoryId) => {
    setSelectedInventory((current) =>
      current.includes(inventoryId)
        ? current.filter((id) => id !== inventoryId)
        : [...current, inventoryId]
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedOrg) {
      setError('Please select an approved organisation');
      return;
    }
    if (selectedInventory.length === 0) {
      setError('Please select at least one inventory item');
      return;
    }

    setLoading(true);

    try {
      const response = await api.distributions.create(selectedOrg, selectedInventory);
      setSelectedOrg('');
      setSelectedInventory([]);
      setInventory((current) => current.filter((item) => !selectedInventory.includes(item.inventory_id)));
      setSuccess(`Sent ${response.distributions.length} item(s) to organisation successfully`);
    } catch (err) {
      setError(err.message || 'Failed to create distribution');
    } finally {
      setLoading(false);
    }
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
        Push Items to Organisation
      </h2>

      {loadingData && <p>Loading approved organisations and inventory...</p>}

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

      {success && (
        <div
          style={{
            backgroundColor: `${tokens.colors.success}20`,
            color: tokens.colors.success,
            padding: tokens.spacing.md,
            borderRadius: tokens.borderRadius.md,
            marginBottom: tokens.spacing.lg,
            fontSize: tokens.fontSize.sm,
          }}
        >
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <label style={{ display: 'block', marginBottom: tokens.spacing.sm, fontWeight: tokens.fontWeight.semibold }}>
          Approved Organisation
        </label>
        <select
          value={selectedOrg}
          onChange={(e) => setSelectedOrg(e.target.value)}
          style={{
            width: '100%',
            padding: tokens.spacing.md,
            borderRadius: tokens.borderRadius.md,
            border: `1px solid ${tokens.colors.gray[300]}`,
            marginBottom: tokens.spacing.lg,
            fontSize: tokens.fontSize.base,
          }}
        >
          <option value="">Select an organisation</option>
          {organisations.map((org) => (
            <option key={org.id} value={org.id}>
              {org.name}
            </option>
          ))}
        </select>

        <div style={{ marginBottom: tokens.spacing.lg }}>
          <div style={{ marginBottom: tokens.spacing.sm, fontWeight: tokens.fontWeight.semibold }}>
            Available Inventory Items
          </div>
          {inventory.length === 0 && <p>No available inventory to distribute.</p>}
          {inventory.map((item) => (
            <label
              key={item.inventory_id}
              style={{
                display: 'flex',
                alignItems: 'center',
                marginBottom: tokens.spacing.sm,
                backgroundColor: tokens.colors.gray[50],
                padding: tokens.spacing.sm,
                borderRadius: tokens.borderRadius.md,
              }}
            >
              <input
                type="checkbox"
                checked={selectedInventory.includes(item.inventory_id)}
                onChange={() => toggleInventory(item.inventory_id)}
                style={{ marginRight: tokens.spacing.md }}
              />
              <div>
                <div style={{ fontWeight: tokens.fontWeight.semibold }}>{item.item_barcode}</div>
                <div style={{ fontSize: tokens.fontSize.sm, color: tokens.colors.gray[600] }}>
                  Assigned at {new Date(item.arrived_at).toLocaleString()}
                </div>
              </div>
            </label>
          ))}
        </div>

        <Button type="submit" variant="primary" size="md" disabled={loading || loadingData} style={{ width: '100%' }}>
          {loading ? 'Sending items…' : 'Send to Organisation'}
        </Button>
      </form>
    </Card>
  );
};
