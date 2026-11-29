import { AwsClient } from 'aws4fetch';

export async function generateSignedUrl(key, env, { expiresIn = 3600 } = {}) {
  const client = new AwsClient({
    accessKeyId: env.R2_ACCESS_KEY_ID,
    secretAccessKey: env.R2_SECRET_ACCESS_KEY,
    service: 's3',
    region: 'auto',
  });

  const endpoint = `https://${env.CF_ACCOUNT_ID}.r2.cloudflarestorage.com/${env.R2_BUCKET_NAME}/${key}`;
  const url = new URL(endpoint);
  url.searchParams.set('X-Amz-Expires', String(expiresIn));

  const signed = await client.sign(new Request(url.toString(), { method: 'PUT' }), {
    aws: { signQuery: true },
  });

  return signed.url;
}

export function getPublicUrl(key, env) {
  return `${env.R2_PUBLIC_URL}/${key}`;
}
