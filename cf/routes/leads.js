import { getDb } from '../helpers/db.js';
import { sendEmail } from '../helpers/email.js';
import { jsonResp } from '../helpers/response.js';
import { createRecord } from './collections.js';

export async function handleSubmitLead(request, env, { mongo }) {
  const { record, error } = await createRecord(request, 'leads', getDb(mongo, env).collection('leads'));
  if (error) return error;

  if (env.LEAD_ALERT_EMAIL && env.MAILTRAP_API_TOKEN && env.MAILTRAP_FROM_EMAIL) {
    try {
      await sendEmail({
        to: env.LEAD_ALERT_EMAIL,
        subject: 'New agency project inquiry',
        text: [record.name, record.email, record.company, record.budget, record.service, record.message]
          .filter(Boolean).join('\n'),
      }, env);
    } catch {
      console.error('Lead email delivery failed', record.id);
    }
  }
  return jsonResp({ success: true, data: { id: record.id } }, 201);
}
