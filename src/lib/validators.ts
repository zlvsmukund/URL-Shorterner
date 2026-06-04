import { z } from 'zod';

const aliasPattern = /^[A-Za-z0-9_-]{3,32}$/;

export const createLinkSchema = z.object({
  url: z.string().min(1, 'Enter a URL'),
  alias: z
    .string()
    .trim()
    .transform((value) => (value.length === 0 ? undefined : value))
    .pipe(z.string().regex(aliasPattern, 'Alias must be 3-32 characters and use letters, numbers, _ or -').optional())
    .optional(),
  password: z
    .string()
    .trim()
    .transform((value) => (value.length === 0 ? undefined : value))
    .optional(),
  expiresInHours: z
    .union([z.string(), z.number()])
    .optional()
    .transform((value) => {
      if (value === undefined || value === null || value === '') {
        return undefined;
      }

      const numericValue = typeof value === 'number' ? value : Number(value);
      return Number.isFinite(numericValue) ? numericValue : undefined;
    })
    .refine((value) => value === undefined || (Number.isInteger(value) && value > 0 && value <= 8760), {
      message: 'Expiration must be between 1 and 8760 hours'
    }),
  maxClicks: z
    .union([z.string(), z.number()])
    .optional()
    .transform((value) => {
      if (value === undefined || value === null || value === '') {
        return undefined;
      }

      const numericValue = typeof value === 'number' ? value : Number(value);
      return Number.isFinite(numericValue) ? numericValue : undefined;
    })
    .refine((value) => value === undefined || (Number.isInteger(value) && value > 0 && value <= 1000000), {
      message: 'Click limit must be between 1 and 1000000'
    })
});

export const unlockSchema = z.object({
  password: z.string().min(1, 'Password is required')
});

export type CreateLinkInput = z.infer<typeof createLinkSchema>;
export type UnlockInput = z.infer<typeof unlockSchema>;
