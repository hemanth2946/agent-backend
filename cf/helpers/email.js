/**
 * Send a transactional email via Mailtrap.
 * Throws on non-2xx responses.
 */
export async function sendEmail({ to, subject, html, text }, env) {
  const toList = Array.isArray(to) ? to.map((e) => ({ email: e })) : [{ email: to }];

  const res = await fetch('https://send.api.mailtrap.io/api/send', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Api-Token': env.MAILTRAP_API_TOKEN,
    },
    body: JSON.stringify({
      from: {
        email: env.MAILTRAP_FROM_EMAIL ?? 'agency@example.com',
        name: env.MAILTRAP_FROM_NAME ?? '[AGENCY NAME]',
      },
      to: toList,
      subject,
      html,
      text,
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Email send failed (${res.status}): ${detail}`);
  }

  return res.json();
}
