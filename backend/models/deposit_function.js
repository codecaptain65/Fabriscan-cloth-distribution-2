import { supabase } from '../config/supabase.js';
import { SupabaseModel } from './modelHelpers.js';

const columns = ['deposit_id', 'item_barcode', 'bin_id', 'donor_id', 'deposited_at'];

export class Deposit extends SupabaseModel {
  static table = 'deposits';
  static primaryKey = 'deposit_id';
  static idProperty = 'id';
  static client = supabase;

  static fromDatabase(row) {
    return new Deposit({
      id: row.deposit_id,
      deposit_id: row.deposit_id,
      barcode: row.item_barcode,
      item_barcode: row.item_barcode,
      binId: row.bin_id,
      bin_id: row.bin_id,
      donorId: row.donor_id,
      donor_id: row.donor_id,
      createdAt: row.deposited_at,
      deposited_at: row.deposited_at,
    });
  }

  static toDatabase(values) {
    const result = {};
    const aliases = { id: 'deposit_id', barcode: 'item_barcode', binId: 'bin_id', donorId: 'donor_id' };
    for (const [key, value] of Object.entries(values)) {
      const column = aliases[key] || key;
      if (columns.includes(column)) result[column] = value;
    }
    return result;
  }
}
