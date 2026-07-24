import { supabase } from '../config/supabase.js';
import { SupabaseModel } from './modelHelpers.js';

const columns = ['org_id', 'name', 'contact_person', 'contact_email', 'status', 'approved_by', 'created_at'];

export class Organisation extends SupabaseModel {
  static table = 'organisations';
  static primaryKey = 'org_id';
  static idProperty = 'id';
  static client = supabase;

  static fromDatabase(row) {
    return new Organisation({
      id: row.org_id,
      org_id: row.org_id,
      name: row.name,
      contactName: row.contact_person,
      contact_person: row.contact_person,
      contactEmail: row.contact_email,
      contact_email: row.contact_email,
      status: row.status,
      approvedBy: row.approved_by,
      approved_by: row.approved_by,
      createdAt: row.created_at,
      created_at: row.created_at,
    });
  }

  static toDatabase(values) {
    const result = {};
    const aliases = { id: 'org_id', contactName: 'contact_person', contactEmail: 'contact_email', approvedBy: 'approved_by' };
    for (const [key, value] of Object.entries(values)) {
      const column = aliases[key] || key;
      if (columns.includes(column)) result[column] = value;
    }
    return result;
  }
}
