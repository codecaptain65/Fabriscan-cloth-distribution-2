import { supabase } from '../config/supabase.js';
import { SupabaseModel } from './modelHelpers.js';

const columns = ['bin_id', 'barcode', 'location_name', 'site_contact_id', 'status', 'created_at'];

export class Bin extends SupabaseModel {
  static table = 'bins';
  static primaryKey = 'bin_id';
  static idProperty = 'id';
  static client = supabase;

  static fromDatabase(row) {
    return new Bin({
      id: row.bin_id,
      bin_id: row.bin_id,
      barcode: row.barcode,
      location: row.location_name,
      location_name: row.location_name,
      siteContactId: row.site_contact_id,
      site_contact_id: row.site_contact_id,
      status: row.status,
      createdAt: row.created_at,
      created_at: row.created_at,
    });
  }

  static toDatabase(values) {
    const result = {};
    const aliases = { id: 'bin_id', location: 'location_name', siteContactId: 'site_contact_id' };
    for (const [key, value] of Object.entries(values)) {
      const column = aliases[key] || key;
      if (columns.includes(column)) result[column] = value;
    }
    return result;
  }
}
