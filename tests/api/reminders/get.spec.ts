import { test, expect } from '@fixtures/api.fixture';
import { createReminder } from '@utils/helpers';
import { ReminderSchema, ErrorResponseSchema } from '@utils/reminders.schema';
import { parseBody } from '@utils/parse-response';

test.describe('GET /reminders/{id} @GetReminder', () => {

    test('returns a created reminder by id', async ({ api }) => {
        const { reminder } = await createReminder(api);
        const response = await api.getById(reminder.id);
        const body = await parseBody(response, ReminderSchema, 200);
        expect(body.id).toBe(reminder.id);
        expect(body.patientName).toBe(reminder.patientName);
        expect(body.title).toBe(reminder.title);
    });

    test('returns all reminder fields including notes', async ({ api }) => {
        const { reminder } = await createReminder(api, {
            notes: 'Bring the lab results',
        });

        const response = await api.getById(reminder.id);
        const body = await parseBody(response, ReminderSchema, 200);
        expect(body.notes).toBe('Bring the lab results');
        expect(body.dueDate).toBe(reminder.dueDate);
        expect(body.createdAt).toBe(reminder.createdAt);
    });

    test('returns 404 for a non-existing id', async ({ api }) => {
        const response = await api.getById('does-not-exist');
        await parseBody(response, ErrorResponseSchema, 404);
    });

    test('returns 404 for a random uuid id', async ({ api }) => {
        const response = await api.getById('550e8400-e29b-41d4-a716-446655440000');
        await expect(response).toHaveApiStatus(404);
    });

    test('returns 404 for an extremely long id', async ({ api }) => {
        const longId = 'r-' + '9'.repeat(5000);
        const response = await api.getById(longId);
        await expect(response).toHaveApiStatus(404);
    });

    test('returns 404 for id with special characters', async ({ api }) => {
        const response = await api.getById("../../../etc/passwd");
        await expect(response).toHaveApiStatus(404);
    });

    test('rejects ids that look like SQL injection payloads', async ({ api }) => {
        const response = await api.getById("' OR '1'='1");
        await expect(response).toHaveApiStatus(404);
    });
});
