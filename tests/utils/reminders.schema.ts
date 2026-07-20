import { z } from 'zod';

const IsoDateString = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), {
    message: 'Expected a valid ISO 8601 date-time string',
  });

export const ReminderSchema = z.object({
  id: z.string(),
  patientName: z.string().min(1),
  title: z.string().min(1),
  notes: z.string(),
  dueDate: IsoDateString,
  status: z.enum(['Open', 'Done']),
  createdAt: IsoDateString,
});

export type Reminder = z.infer<typeof ReminderSchema>;

export const ReminderListSchema = z.object({
  items: z.array(ReminderSchema),
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1),
  total: z.number().int().min(0),
});

export const ErrorResponseSchema = z.object({
  error: z.string(),
});

export const ValidationErrorResponseSchema = z.object({
  errors: z.array(z.string()),
});
