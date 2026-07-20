import { RemindersApi, ReminderInput } from '@utils/reminders-api';
import { ReminderSchema } from '@utils/reminders.schema';
import { parseBody } from '@utils/parse-response';

export function buildReminderPayload(overrides: ReminderInput = {}): ReminderInput {
  const merged: ReminderInput = {
    patientName: 'Test User',
    title: 'Test reminder',
    dueDate: new Date(Date.now() + 60000).toISOString(),
    ...overrides,
  };

  // Skip undefined fields so tests can omit required fields on purpose.
  const payload: ReminderInput = {};

  if (merged.patientName !== undefined) payload.patientName = merged.patientName;
  if (merged.title !== undefined) payload.title = merged.title;
  if (merged.dueDate !== undefined) payload.dueDate = merged.dueDate;
  if (merged.notes !== undefined) payload.notes = merged.notes;
  if (merged.status !== undefined) payload.status = merged.status;

  return payload;
}

export async function createReminder(api: RemindersApi, overrides: ReminderInput = {}) {
  const payload = buildReminderPayload(overrides);
  const response = await api.create(payload);
  const reminder = await parseBody(response, ReminderSchema, 201);
  return { response, reminder };
}
