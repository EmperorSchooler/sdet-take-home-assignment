import { test, expect } from '@fixtures/api.fixture';

test.describe('Reminders API health @Healthcheck', () => {
    test('GET /health returns 200 and ok status', async ({ api }) => {
        const response = await api.health();
        await expect(response).toHaveApiStatus(200);

        const body = await response.json();
        expect(body).toEqual({ status: 'ok' });
    });
});
