import { useState } from 'react';
import { api } from '../../services/api';
import { tokens } from '../../styles/tokens';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';

export const DepositForm = ({ onSuccess }) => {
  const [binBarcode, setBinBarcode] = useState('');
  const [itemCount, setItemCount] = useState('');
  const [estimatedWeight, setEstimatedWeight] = useState('');
  const [clothingType, setClothingType] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [depositBarcode, setDepositBarcode] = useState('');

  const validateForm = () => {
    if (!binBarcode.trim()) {
      setError('Bin barcode is required');
      return false;
    }
    if (!itemCount || itemCount < 1) {
      setError('Item count must be at least 1');
      return false;
    }
    if (!estimatedWeight || estimatedWeight < 0.1) {
      setError('Estimated weight must be at least 0.1 kg');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setDepositBarcode('');

    if (!validateForm()) return;

    setLoading(true);
    try {
      const response = await api.post('/deposits', {
        binBarcode,
        itemCount: parseInt(itemCount),
        estimatedWeight: parseFloat(estimatedWeight),
        clothingType,
        notes,
      });

      setDepositBarcode(response.barcode);
      setSuccess(`Deposit created successfully! Barcode: ${response.barcode}`);
      
      setBinBarcode('');
      setItemCount('');
      setEstimatedWeight('');
      setClothingType('');
      setNotes('');

      onSuccess?.();
    } catch (err) {
      setError(err.message || 'Failed to create deposit');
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
        Make a Deposit
      </h2>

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
          {depositBarcode && (
            <div style={{ marginTop: tokens.spacing.md, fontWeight: tokens.fontWeight.bold }}>
              <Badge variant="success">Your Deposit Barcode: {depositBarcode}</Badge>
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <Input
          type="text"
          label="Bin Barcode"
          placeholder="Scan or enter bin barcode"
          value={binBarcode}
          onChange={(e) => setBinBarcode(e.target.value)}
          required
        />

        <Input
          type="number"
          label="Number of Items"
          placeholder="e.g., 5"
          value={itemCount}
          onChange={(e) => setItemCount(e.target.value)}
          required
          min="1"
        />

        <Input
          type="number"
          label="Estimated Weight (kg)"
          placeholder="e.g., 2.5"
          value={estimatedWeight}
          onChange={(e) => setEstimatedWeight(e.target.value)}
          required
          min="0.1"
          step="0.1"
        />

        <Input
          type="text"
          label="Clothing Type (Optional)"
          placeholder="e.g., shirts, jeans, dresses"
          value={clothingType}
          onChange={(e) => setClothingType(e.target.value)}
        />

        <Input
          type="text"
          label="Notes (Optional)"
          placeholder="e.g., Good condition, no stains"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={loading}
          style={{ width: '100%' }}
        >
          {loading ? 'Creating Deposit...' : 'Create Deposit'}
        </Button>
      </form>
    </Card>
  );
};