import { MongoClient } from 'mongodb';

// Module-level singleton — Workers reuse isolates across requests.
// maxPoolSize: 1 keeps one connection per isolate instance.
let _client = null;
let _connecting = null;

export async function getMongoClient(env) {
  if (_client) return _client;
  // Guard against concurrent requests racing to connect: without this,
  // a request can observe a half-constructed client (assigned but not yet
  // connected) that belongs to another request's I/O context, which hangs
  // instead of erroring on Workers. Awaiting one shared promise ensures every
  // concurrent caller gets back the same fully-connected client.
  if (!_connecting) {
    const client = new MongoClient(env.MONGO_URI, {
      maxPoolSize: 1,
      serverMonitoringMode: 'poll',
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 10000,
    });
    _connecting = client.connect()
      .then(() => {
        _client = client;
        return client;
      })
      .catch((err) => {
        _connecting = null;
        throw err;
      });
  }
  return _connecting;
}

export function getDb(client, env) {
  return client.db(env.MONGO_DATABASE || 'agency');
}
