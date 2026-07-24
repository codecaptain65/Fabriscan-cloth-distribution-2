export class SupabaseModel {
  constructor(row) {
    Object.assign(this, row);
  }

  toJSON() {
    return { ...this };
  }

  async update(values) {
    const { data, error } = await this.constructor.client
      .from(this.constructor.table)
      .update(this.constructor.toDatabase(values))
      .eq(this.constructor.primaryKey, this[this.constructor.idProperty])
      .select()
      .single();

    if (error) throw error;
    Object.assign(this, this.constructor.fromDatabase(data));
    return this;
  }

  static fromDatabase(row) {
    return new this(this.constructor.fromDatabase ? this.constructor.fromDatabase(row) : row);
  }

  static toDatabase(values) {
    return values;
  }

  static async findByPk(id, options = {}) {
    return this.findOne({ where: { [this.idProperty]: id }, ...options });
  }

  static async create(values) {
    const { data, error } = await this.client
      .from(this.table)
      .insert(this.toDatabase(values))
      .select()
      .single();

    if (error) throw error;
    return this.fromDatabase(data);
  }

  static async findOne(options = {}) {
    const rows = await this.findRows(options, true);
    return rows[0] || null;
  }

  static async findAll(options = {}) {
    return this.findRows(options, false);
  }

  static async count(options = {}) {
    const rows = await this.findRows(options, false);
    return rows.length;
  }

  static async destroy(options = {}) {
    let query = this.client.from(this.table).delete();
    query = this.applyWhere(query, options.where || {});
    const { error } = await query;
    if (error) throw error;
  }

  static async findRows(options, single) {
    let query = this.client.from(this.table).select('*');
    query = this.applyWhere(query, options.where || {});

    if (options.order?.[0]) {
      const [field, direction] = options.order[0];
      query = query.order(this.toColumn(field), { ascending: direction !== 'DESC' });
    }

    if (single) query = query.limit(1);

    const { data, error } = await query;
    if (error) throw error;

    const instances = (data || []).map((row) => this.fromDatabase(row));
    if (options.include) {
      const includes = Array.isArray(options.include) ? options.include : [options.include];
      await Promise.all(instances.map((instance) => this.attachIncludes(instance, includes)));
    }
    return instances;
  }

  static applyWhere(query, where) {
    for (const [field, value] of Object.entries(where)) {
      const column = this.toColumn(field);
      query = Array.isArray(value) ? query.in(column, value) : query.eq(column, value);
    }
    return query;
  }

  static toColumn(field) {
    if (field === this.idProperty) return this.primaryKey;
    return field.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
  }

  static async attachIncludes(instance, includes) {
    for (const include of includes) {
      const relatedModel = include.model;
      const relation = include.as || relatedModel.table;
      const foreignKeys = {
        siteContact: 'siteContactId',
        bin: 'binId',
        collection: 'collectionId',
        inventory: 'inventoryId',
      };
      const foreignKey = foreignKeys[relation];
      if (!foreignKey || instance[foreignKey] === undefined) continue;
      instance[relation] = await relatedModel.findByPk(instance[foreignKey], include);
    }
  }
}
