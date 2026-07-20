import { test, expect } from '@fixtures/api.fixture';
import { Reminder, ReminderListSchema } from '@utils/reminders.schema';
import { parseBody } from '@utils/parse-response';
import { parseDates, isSorted } from '@utils/sort-helpers';

test.describe('GET /reminders list and query behavior @RemindersList', () => {

    test('returns default pagination values and valid schema', async ({ api }) => {
        const response = await api.list();
        const body = await parseBody(response, ReminderListSchema, 200);
        expect(body.page).toBe(1);
        expect(body.pageSize).toBe(10);
        expect(body.items.length).toBeLessThanOrEqual(10);
    });

    test('returns the requested pageSize and schema matches', async ({ api }) => {
        const response = await api.list({ pageSize: 5 });
        const body = await parseBody(response, ReminderListSchema, 200);
        expect(body.pageSize).toBe(5);
        expect(body.items.length).toBeLessThanOrEqual(5);
    });

    test('returns an empty item list for a page beyond available pages', async ({ api }) => {
        const response = await api.list({ page: 9999, pageSize: 10 });
        const body = await parseBody(response, ReminderListSchema, 200);
        expect(body.items).toEqual([]);
        expect(body.total).toBe(0);
    });

    test('filters reminders by Open status', async ({ api }) => {
        const response = await api.list({ status: 'Open', pageSize: 20 });
        const body = await parseBody(response, ReminderListSchema, 200);
        body.items.forEach((item: Reminder) => expect(item.status).toBe('Open'));
    });

    test('filters reminders by Done status', async ({ api }) => {
        const response = await api.list({ status: 'Done', pageSize: 20 });
        const body = await parseBody(response, ReminderListSchema, 200);
        body.items.forEach((item: Reminder) => expect(item.status).toBe('Done'));
    });

    test('sorts by createdAt ascending', async ({ api }) => {
        const response = await api.list({ sort: 'createdAt', order: 'asc', pageSize: 20 });
        const body = await parseBody(response, ReminderListSchema, 200);
        const values = parseDates(body.items).map((item) => item.createdAt);
        expect(isSorted(values)).toBe(true);
    });

    test('sorts by createdAt descending', async ({ api }) => {
        const response = await api.list({ sort: 'createdAt', order: 'desc', pageSize: 20 });
        const body = await parseBody(response, ReminderListSchema, 200);
        const values = parseDates(body.items).map((item) => item.createdAt);
        expect(isSorted(values, true)).toBe(true);
    });

    test('sorts by dueDate ascending', async ({ api }) => {
        const response = await api.list({ sort: 'dueDate', order: 'asc', pageSize: 20 });
        const body = await parseBody(response, ReminderListSchema, 200);
        const values = parseDates(body.items).map((item) => item.dueDate);
        expect(isSorted(values)).toBe(true);
    });

    test('sorts by dueDate descending', async ({ api }) => {
        const response = await api.list({ sort: 'dueDate', order: 'desc', pageSize: 20 });
        const body = await parseBody(response, ReminderListSchema, 200);
        const values = parseDates(body.items).map((item) => item.dueDate);
        expect(isSorted(values, true)).toBe(true);
    });

    test('supports combined status filtering and dueDate sorting', async ({ api }) => {
        const response = await api.list({ status: 'Open', sort: 'dueDate', order: 'asc', pageSize: 20 });
        const body = await parseBody(response, ReminderListSchema, 200);
        body.items.forEach((item: Reminder) => expect(item.status).toBe('Open'));

        const values = parseDates(body.items).map((item) => item.dueDate);
        expect(isSorted(values)).toBe(true);
    });

    test('page 2 returns different items than page 1', async ({ api }) => {
        const first = await api.list({ page: 1, pageSize: 5 });
        const second = await api.list({ page: 2, pageSize: 5 });

        const firstBody = await parseBody(first, ReminderListSchema, 200);
        const secondBody = await parseBody(second, ReminderListSchema, 200);

        const firstIds = firstBody.items.map((item) => item.id);
        const secondIds = secondBody.items.map((item) => item.id);

        expect(firstIds.length).toBeGreaterThan(0);
        expect(secondIds.length).toBeGreaterThan(0);
        expect(firstIds).not.toEqual(secondIds);
    });

    test('accepts page and pageSize as strings', async ({ api }) => {
        const response = await api.list({ page: '2' as any, pageSize: '5' as any });
        const body = await parseBody(response, ReminderListSchema, 200);
        expect(typeof body.page).toBe('number');
        expect(typeof body.pageSize).toBe('number');
    });

    test('rejects non-integer page and pageSize values', async ({ api }) => {
        const response = await api.list({ page: 1.5 as any, pageSize: 2.2 as any });
        await expect(response).toHaveApiStatus(400);
    });

    test('handles very large pageSize gracefully', async ({ api }) => {
        const response = await api.list({ pageSize: 1000 });
        await expect(response).toHaveApiStatus(200);
    });

    test('returns no items for an unknown status filter', async ({ api }) => {
        const response = await api.list({ status: 'Pending' as any, pageSize: 20 });
        const body = await parseBody(response, ReminderListSchema, 200);
        expect(body.items).toEqual([]);
    });

    test('returns a consistent total across pages', async ({ api }) => {
        const first = await api.list({ page: 1, pageSize: 5 });
        const second = await api.list({ page: 2, pageSize: 5 });

        const firstBody = await parseBody(first, ReminderListSchema, 200);
        const secondBody = await parseBody(second, ReminderListSchema, 200);

        expect(firstBody.total).toBe(secondBody.total);
    });

    test('reports total as a full matching count across all pages', async ({ api }) => {
        const first = await api.list({ page: 1, pageSize: 5, status: 'Open' });
        const second = await api.list({ page: 2, pageSize: 10, status: 'Open' });

        const firstBody = await parseBody(first, ReminderListSchema, 200);
        const secondBody = await parseBody(second, ReminderListSchema, 200);

        expect(firstBody.total).toBeGreaterThanOrEqual(firstBody.items.length);
        expect(firstBody.total).toBe(secondBody.total);
    });
});
