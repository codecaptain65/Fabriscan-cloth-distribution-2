import { supabase } from '../config/supabase.js';
import { SupabaseModel } from './modelHelpers.js';

const columns = ['collection_id', 'bin_id', 'volunteer_id', 'site_contact_id', 'site_contact_approved', 'collected_at'];

export class Collection extends SupabaseModel {
  static table = 'collections';
  static primaryKey = 'collection_id';
  static idProperty = 'id';
  static client = supabase;

  static fromDatabase(row) {
    return new Collection({
      id: row.collection_id,
      collection_id: row.collection_id,
      binId: row.bin_id,
      bin_id: row.bin_id,
      volunteerId: row.volunteer_id,
      volunteer_id: row.volunteer_id,
      siteContactId: row.site_contact_id,
      site_contact_id: row.site_contact_id,
      siteContactApproved: row.site_contact_approved,
      site_contact_approved: row.site_contact_approved,
      collectedAt: row.collected_at,
      collected_at: row.collected_at,
    });
  }

  static toDatabase(values) {
    const result = {};
    const aliases = {
      id: 'collection_id',
      binId: 'bin_id',
      volunteerId: 'volunteer_id',
      siteContactId: 'site_contact_id',
      siteContactApproved: 'site_contact_approved',
    };
    for (const [key, value] of Object.entries(values)) {
      const column = aliases[key] || key;
      if (columns.includes(column)) result[column] = value;
    }
    return result;
  }
}
