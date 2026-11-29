/**
 * Tiny field validator.
 * Returns an object of { field: message } if any rules fail, or null if all pass.
 *
 * Rule keys: required, type ('string'|'email'|'slug'|'number'), enum, min, max
 */
export function validate(data, schema) {
  const errors = {};

  for (const [field, rules] of Object.entries(schema)) {
    const value = data[field];
    const missing = value === undefined || value === null || value === '';

    if (rules.required && missing) {
      errors[field] = `${field} is required`;
      continue;
    }
    if (missing) continue;

    if (
      (rules.type === 'string' || rules.type === 'email' || rules.type === 'slug') &&
      typeof value !== 'string'
    ) {
      errors[field] = `${field} must be a string`;
      continue;
    }

    if (rules.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      errors[field] = `${field} must be a valid email`;
    }

    if (rules.type === 'slug' && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
      errors[field] = `${field} must be a valid slug (lowercase, numbers, hyphens)`;
    }

    if (rules.enum && !rules.enum.includes(value)) {
      errors[field] = `${field} must be one of: ${rules.enum.join(', ')}`;
    }

    if (rules.type === 'number') {
      const n = Number(value);
      if (Number.isNaN(n)) {
        errors[field] = `${field} must be a number`;
      } else {
        if (rules.min !== undefined && n < rules.min) errors[field] = `${field} must be >= ${rules.min}`;
        if (rules.max !== undefined && n > rules.max) errors[field] = `${field} must be <= ${rules.max}`;
      }
    }
  }

  return Object.keys(errors).length ? errors : null;
}
