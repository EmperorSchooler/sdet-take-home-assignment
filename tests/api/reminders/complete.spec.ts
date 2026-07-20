import { test, expect } from '@fixtures/api.fixture';
import { createReminder } from '@utils/helpers';
import { ReminderSchema, ErrorResponseSchema } from '@utils/reminders.schema';
import { parseBody } from '@utils/parse-response';

test.describe('POST /reminders/{id}/complete @CompleteReminder', () => {

    test('marks an Open reminder as Done', async ({ api }) => {
        const { reminder } = await createReminder(api, { status: 'Open', patientName: 'Jane', title: 'Follow-up' });

        const response = await api.complete(reminder.id);
        const body = await parseBody(response, ReminderSchema, 200);
        expect(body.status).toBe('Done');
    });

    test('returns the same reminder fields except status', async ({ api }) => {
        const { reminder } = await createReminder(api, {
            status: 'Open',
            patientName: 'Bob',
            title: 'Blood Test',
            notes: 'Fasting required',
        });

        const response = await api.complete(reminder.id);
        const body = await parseBody(response, ReminderSchema, 200);
        expect(body.id).toBe(reminder.id);
        expect(body.patientName).toBe(reminder.patientName);
        expect(body.title).toBe(reminder.title);
        expect(body.notes).toBe(reminder.notes);
        expect(body.dueDate).toBe(reminder.dueDate);
        expect(body.createdAt).toBe(reminder.createdAt);
        expect(body.status).toBe('Done');
    });

    test('persists the updated status after completion', async ({ api }) => {
        const { reminder } = await createReminder(api, { status: 'Open', patientName: 'Mia', title: 'Check-in' });

        await api.complete(reminder.id);
        const getResponse = await api.getById(reminder.id);
        const body = await parseBody(getResponse, ReminderSchema, 200);
        expect(body.status).toBe('Done');
    });

    test('can complete a reminder that is already Done', async ({ api }) => {
        const { reminder } = await createReminder(api, { status: 'Done', patientName: 'Sam', title: 'Already done' });

        const response = await api.complete(reminder.id);
        const body = await parseBody(response, ReminderSchema, 200);
        expect(body.status).toBe('Done');
    });

    test('is idempotent when completing a reminder twice', async ({ api }) => {
        const { reminder } = await createReminder(api, { status: 'Open', patientName: 'Luis', title: 'Review' });

        await parseBody(await api.complete(reminder.id), ReminderSchema, 200);
        const secondResponse = await api.complete(reminder.id);
        const body = await parseBody(secondResponse, ReminderSchema, 200);
        expect(body.status).toBe('Done');
    });

    test('concurrent completes remain consistent', async ({ api }) => {
        const { reminder } = await createReminder(api, { status: 'Open', patientName: 'Concurrent', title: 'Race' });

        const [a, b] = await Promise.all([api.complete(reminder.id), api.complete(reminder.id)]);
        const bodyA = await parseBody(a, ReminderSchema, 200);
        const bodyB = await parseBody(b, ReminderSchema, 200);
        expect(bodyA.status).toBe('Done');
        expect(bodyB.status).toBe('Done');
    });

    test('returns 404 for a non-existing id', async ({ api }) => {
        const response = await api.complete('does-not-exist');
        await parseBody(response, ErrorResponseSchema, 404);
    });
});
