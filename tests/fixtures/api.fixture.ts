import { test as base, expect as baseExpect, APIResponse } from '@playwright/test';
import { RemindersApi } from '@utils/reminders-api';

export const expect = baseExpect.extend({
  async toHaveApiStatus(response: APIResponse, expectedStatus: number) {
    const actualStatus = response.status();
    if (actualStatus === expectedStatus) {
      return { pass: true, message: () => '' };
    }
    const endpoint = new URL(response.url()).pathname;
    const body = (await response.text()).trim().slice(0, 400) || '<empty response>';
    return {
      pass: false,
      message: () =>
        `API ${endpoint}\n` +
        `  Expected status: ${expectedStatus}\n` +
        `  Received status: ${actualStatus}\n` +
        `  Response body: ${body}`,
    };
  },
});

interface MyFixtures {
  api: RemindersApi;
}

export const test = base.extend<MyFixtures>({
  api: async ({ request }, use) => {
    await use(new RemindersApi(request));
  },
});
