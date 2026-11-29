import { MongoClient } from 'mongodb';

// Module-level singleton — Workers reuse isolates across requests.
// maxPoolSize: 1 keeps one connection per isolate instance.
let _client = null;

export async function getMongoClient(env) {
  if (_client) return _client;
  _client = new MongoClient(env.MONGO_URI, {
    maxPoolSize: 1,
    serverMonitoringMode: 'poll',
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 10000,
  });
  await _client.connect();
  return _client;
}

export function getDb(client, env) {
  return client.db(env.MONGO_DATABASE || 'starter');
}
