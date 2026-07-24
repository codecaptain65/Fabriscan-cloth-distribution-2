import { supabase } from '../config/supabase.js';
import { SupabaseModel } from './modelHelpers.js';

const columns = ['user_id', 'name', 'email', 'password_hash', 'role', 'is_active', 'created_at'];

export class User extends SupabaseModel {
  static table = 'users';
  static primaryKey = 'user_id';
  static idProperty = 'id';
  static client = supabase;

  static fromDatabase(row) {
    return new User({
      id: row.user_id,
      user_id: row.user_id,
      name: row.name,
      email: row.email,
      password: row.password_hash,
      password_hash: row.password_hash,
      role: row.role,
      isActive: row.is_active,
      is_active: row.is_active,
      createdAt: row.created_at,
      created_at: row.created_at,
    });
  }

  static toDatabase(values) {
    const result = {};
    const aliases = { id: 'user_id', password: 'password_hash', isActive: 'is_active' };
    for (const [key, value] of Object.entries(values)) {
      const column = aliases[key] || key;
      if (columns.includes(column)) result[column] = value;
    }
    return result;
  }
}
