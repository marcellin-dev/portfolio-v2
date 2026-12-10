import { z } from "zod";

// Allowed destination base paths — prevents open redirect
const ALLOWED_PATH_PREFIXES = [
  "/fr/",
  "/en/",
  "/fr",
  "/en",
];

export const CreateShareLinkSchema = z.object({
  name: z.string().min(2).max(100),
  target: z.enum(["RESOURCE", "TOOL", "PROJECT", "PAGE"]),
  resourceId: z.string().optional(),
  toolSlug: z.string().optional(),
  projectSlug: z.string().optional(),
  customPath: z
    .string()
    .optional()
    .refine(
      (p) => !p || ALLOWED_PATH_PREFIXES.some((prefix) => p.startsWith(prefix)),
      "Custom path must start with /fr/ or /en/"
    ),
  utmSource: z.string().max(100).optional(),
  utmMedium: z.string().max(100).optional(),
  utmCampaign: z.string().max(100).optional(),
  utmContent: z.string().max(100).optional(),
  expiresAt: z.string().datetime().optional(),
  note: z.string().max(500).optional(),
});

export type CreateShareLinkInput = z.infer<typeof CreateShareLinkSchema>;

export const UpdateShareLinkSchema = CreateShareLinkSchema.partial().extend({
  active: z.boolean().optional(),
});
export type UpdateShareLinkInput = z.infer<typeof UpdateShareLinkSchema>;
