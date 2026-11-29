// Run with: npm run indexes
// Requires MONGO_URI and MONGO_DATABASE in .dev.vars

import { MongoClient } from 'mongodb';

const client = new MongoClient(process.env.MONGO_URI);
await client.connect();

const db = client.db(process.env.MONGO_DATABASE ?? 'starter');

await db.collection('items').createIndexes([
  { key: { slug: 1 }, name: 'slug_unique', unique: true },
  { key: { status: 1, sort_order: 1 }, name: 'status_sort' },
  { key: { created_at: -1 }, name: 'created_at_desc' },
]);

console.log('Indexes created.');
await client.close();
