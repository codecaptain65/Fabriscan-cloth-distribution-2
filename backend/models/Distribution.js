import { supabase } from '../config/supabase.js';
import { SupabaseModel } from './modelHelpers.js';

const columns = ['distribution_id', 'inventory_id', 'org_id', 'distributed_by', 'org_rep_id', 'distributed_at'];

export class Distribution extends SupabaseModel {
  static table = 'distributions';
  static primaryKey = 'distribution_id';
  static idProperty = 'id';
  static client = supabase;

  static fromDatabase(row) {
    return new Distribution({
      id: row.distribution_id,
      distribution_id: row.distribution_id,
      inventoryId: row.inventory_id,
      inventory_id: row.inventory_id,
      orgId: row.org_id,
      org_id: row.org_id,
      distributedBy: row.distributed_by,
      distributed_by: row.distributed_by,
      orgRepId: row.org_rep_id,
      org_rep_id: row.org_rep_id,
      assignedAt: row.distributed_at,
      distributed_at: row.distributed_at,
    });
  }

  static toDatabase(values) {
    const result = {};
    const aliases = {
      id: 'distribution_id',
      inventoryId: 'inventory_id',
      orgId: 'org_id',
      distributedBy: 'distributed_by',
      orgRepId: 'org_rep_id',
      assignedAt: 'distributed_at',
    };
    for (const [key, value] of Object.entries(values)) {
      const column = aliases[key] || key;
      if (columns.includes(column)) result[column] = value;
    }
    return result;
  }
}
