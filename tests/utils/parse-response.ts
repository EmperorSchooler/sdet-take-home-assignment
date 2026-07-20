import { APIResponse } from '@playwright/test';
import { ZodTypeAny } from 'zod';
import { expect } from '@fixtures/api.fixture';

// Check the status code, then validate and return the JSON body.
export async function parseBody(response: APIResponse, schema: ZodTypeAny, expectedStatus: number) {
  await expect(response).toHaveApiStatus(expectedStatus);
  const body = await response.json();
  return schema.parse(body);
}
