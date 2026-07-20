import { test, expect } from '@fixtures/api.fixture';
import { createReminder, buildReminderPayload } from '@utils/helpers';
import { ReminderSchema, ValidationErrorResponseSchema } from '@utils/reminders.schema';
import { parseBody } from '@utils/parse-response';

test.describe('POST /reminders @CreateReminder', () => {

    test('creates a reminder with required fields', async ({ api }) => {
        const { reminder } = await createReminder(api, {
            patientName: 'Ada Lovelace',
            title: 'Follow-up call',
            dueDate: '2026-02-01T12:00:00.000Z',
        });

        expect(reminder.patientName).toBe('Ada Lovelace');
        expect(reminder.title).toBe('Follow-up call');
    });

    test('creates a reminder with notes and explicit Done status', async ({ api }) => {
        const { reminder } = await createReminder(api, {
            patientName: 'Ada Lovelace',
            title: 'Bring reports',
            notes: 'Please bring previous reports.',
            dueDate: '2026-02-01T12:00:00.000Z',
            status: 'Done',
        });

        expect(reminder.notes).toBe('Please bring previous reports.');
        expect(reminder.status).toBe('Done');
    });

    test('defaults status to Open when omitted', async ({ api }) => {
        const { reminder } = await createReminder(api, {
            patientName: 'John Doe',
            title: 'Reminder',
            dueDate: new Date().toISOString(),
        });

        expect(reminder.status).toBe('Open');
    });

    test('rejects a request with missing patientName', async ({ api }) => {
        const payload = buildReminderPayload({ patientName: undefined, title: 'Reminder', dueDate: new Date().toISOString() });
        const response = await api.create(payload);

        await parseBody(response, ValidationErrorResponseSchema, 400);
    });

    test('rejects empty patientName', async ({ api }) => {
        const payload = buildReminderPayload({ patientName: '' });
        const response = await api.create(payload);

        await expect(response).toHaveApiStatus(400);
    });

    test('rejects patientName that is only spaces', async ({ api }) => {
        const payload = buildReminderPayload({ patientName: '   ' });
        const response = await api.create(payload);

        await expect(response).toHaveApiStatus(400);
    });

    test('rejects a request with missing title', async ({ api }) => {
        const payload = buildReminderPayload({ title: undefined, dueDate: new Date().toISOString() });
        const response = await api.create(payload);

        await expect(response).toHaveApiStatus(400);
    });

    test('rejects a request with missing dueDate', async ({ api }) => {
        const payload = buildReminderPayload({ dueDate: undefined });
        const response = await api.create(payload);

        await expect(response).toHaveApiStatus(400);
    });

    test('rejects a request with empty title', async ({ api }) => {
        const payload = buildReminderPayload({ title: '' });
        const response = await api.create(payload);

        await expect(response).toHaveApiStatus(400);
    });

    test('rejects a request with whitespace-only title', async ({ api }) => {
        const payload = buildReminderPayload({ title: '   ' });
        const response = await api.create(payload);

        await expect(response).toHaveApiStatus(400);
    });

    test('rejects a request with an invalid dueDate', async ({ api }) => {
        const payload = buildReminderPayload({ dueDate: 'invalid-date' });
        const response = await api.create(payload);

        await expect(response).toHaveApiStatus(400);
    });

    test('rejects a request with invalid status', async ({ api }) => {
        const payload = buildReminderPayload({ status: 'Pending' as any });
        const response = await api.create(payload);

        await expect(response).toHaveApiStatus(400);
    });

    test('accepts an empty notes field', async ({ api }) => {
        const { reminder } = await createReminder(api, { notes: '' });
        expect(reminder.notes).toBe('');
    });

    test('generates unique ids and createdAt for new reminders', async ({ api }) => {
        const first = await createReminder(api, { patientName: 'A', title: 'One' });
        const second = await createReminder(api, { patientName: 'B', title: 'Two' });

        expect(first.reminder.id).not.toBe(second.reminder.id);
        expect(new Date(first.reminder.createdAt).toString()).not.toBe('Invalid Date');
        expect(new Date(second.reminder.createdAt).toString()).not.toBe('Invalid Date');
    });

    test('ignores extra unknown fields in payload', async ({ api }) => {
        const payload: any = {
            patientName: 'X',
            title: 'Extra fields',
            dueDate: new Date().toISOString(),
            extra: 'should be ignored',
        };
        const response = await api.create(payload);
        const body = await parseBody(response, ReminderSchema, 201);
        expect(body).not.toHaveProperty('extra');
    });

    test('accepts dueDate with timezone offsets', async ({ api }) => {
        const payload = { patientName: 'TZ', title: 'TZ test', dueDate: '2026-02-01T12:00:00+05:30' } as any;
        const response = await api.create(payload);
        const body = await parseBody(response, ReminderSchema, 201);
        expect(new Date(body.dueDate).toString()).not.toBe('Invalid Date');
    });

    test('rejects non-string status types', async ({ api }) => {
        const payload: any = { patientName: 'A', title: 'B', dueDate: new Date().toISOString(), status: 123 };
        const response = await api.create(payload);
        await expect(response).toHaveApiStatus(400);
    });

    test('a newly created reminder shows up in the list', async ({ api }) => {
        const { reminder } = await createReminder(api, { title: 'Should appear in list' });

        const response = await api.list({ pageSize: 100 });
        await expect(response).toHaveApiStatus(200);

        const body = await response.json();
        const ids = body.items.map((item: { id: string }) => item.id);
        expect(ids).toContain(reminder.id);
    });

    test('creates separate reminders for duplicate payloads', async ({ api }) => {
        const payload = { patientName: 'D', title: 'Dup', dueDate: new Date().toISOString() };
        const r1 = await api.create(payload);
        const r2 = await api.create(payload);
        const b1 = await parseBody(r1, ReminderSchema, 201);
        const b2 = await parseBody(r2, ReminderSchema, 201);
        expect(b1.id).not.toBe(b2.id);
    });
});
