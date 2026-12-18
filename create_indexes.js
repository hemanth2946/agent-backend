import { MongoClient } from 'mongodb';
import { collections } from './cf/routes/collections.js';

const client = new MongoClient(process.env.MONGO_URI);
try {
  await client.connect();
  const db = client.db(process.env.MONGO_DATABASE ?? 'agency');
  await db.collection('items').createIndexes([
    { key: { slug: 1 }, name: 'slug_unique', unique: true },
    { key: { status: 1, sort_order: 1 }, name: 'status_sort' },
    { key: { created_at: -1 }, name: 'created_at_desc' },
  ]);

  for (const [name, schema] of Object.entries(collections)) {
    const indexes = [{ key: { id: 1 }, name: 'id_unique', unique: true }];
    if (name === 'works') indexes.push({ key: { slug: 1 }, name: 'slug_unique', unique: true });
    if (schema.order) indexes.push({ key: { order: 1, id: 1 }, name: 'order_asc' });
    if (name === 'leads') indexes.push({ key: { createdAt: -1, id: 1 }, name: 'newest_first' });
    await db.collection(name).createIndexes(indexes);
  }
  console.log('Indexes created.');
} finally {
  await client.close();
}
