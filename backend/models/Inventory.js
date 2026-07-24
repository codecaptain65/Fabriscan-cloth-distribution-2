import { supabase } from '../config/supabase.js';
import { SupabaseModel } from './modelHelpers.js';

const columns = ['inventory_id', 'deposit_id', 'collection_id', 'status', 'arrived_at'];

export class Inventory extends SupabaseModel {
  static table = 'inventory';
  static primaryKey = 'inventory_id';
  static idProperty = 'id';
  static client = supabase;

  static fromDatabase(row) {
    return new Inventory({
      id: row.inventory_id,
      inventory_id: row.inventory_id,
      depositId: row.deposit_id,
      deposit_id: row.deposit_id,
      collectionId: row.collection_id,
      collection_id: row.collection_id,
      status: row.status,
      availableAt: row.arrived_at,
      arrived_at: row.arrived_at,
    });
  }

  static toDatabase(values) {
    const result = {};
    const aliases = { id: 'inventory_id', depositId: 'deposit_id', collectionId: 'collection_id', availableAt: 'arrived_at' };
    for (const [key, value] of Object.entries(values)) {
      const column = aliases[key] || key;
      if (columns.includes(column)) result[column] = value;
    }
    return result;
  }
}
