// Run with: npm run seed
// Requires MONGO_URI and MONGO_DATABASE in .dev.vars

import { MongoClient } from 'mongodb';
import { randomUUID } from 'node:crypto';

const makeId = () => `itm_${randomUUID().replace(/-/g, '')}`;

const client = new MongoClient(process.env.MONGO_URI);
await client.connect();

const db = client.db(process.env.MONGO_DATABASE ?? 'starter');
const now = new Date().toISOString();

const items = [
  {
    item_id: makeId(),
    slug: 'sample-item-one',
    name: 'Sample Item One',
    description: 'A sample item used for local development and testing.',
    image_key: null,
    status: 'active',
    sort_order: 1,
    created_at: now,
    updated_at: now,
  },
  {
    item_id: makeId(),
    slug: 'sample-item-two',
    name: 'Sample Item Two',
    description: 'Another sample item to test list pagination.',
    image_key: null,
    status: 'active',
    sort_order: 2,
    created_at: now,
    updated_at: now,
  },
  {
    item_id: makeId(),
    slug: 'draft-item',
    name: 'Draft Item',
    description: 'A draft item — should not appear in public list responses.',
    image_key: null,
    status: 'draft',
    sort_order: 3,
    created_at: now,
    updated_at: now,
  },
];

await db.collection('items').deleteMany({});
await db.collection('items').insertMany(items);

const active = items.filter((i) => i.status === 'active').length;
console.log(`Seeded ${items.length} items (${active} active, ${items.length - active} draft).`);

await client.close();
