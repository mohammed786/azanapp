import { z } from "zod";

export const loginSchema = z.object({
  jamaatId: z.string().min(1, "Jamaat ID is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const azaanApplicationSchema = z.object({
  preferredSlot: z.enum(["Fajr", "Zuhr", "Maghrib"]),
  audioFile: z
    .instanceof(File)
    .refine((file) => file.size <= 10 * 1024 * 1024, "File must be under 10MB")
    .refine(
      (file) => file.type.startsWith("audio/"),
      "File must be an audio file"
    ),
});

export const assignmentSchema = z.object({
  userId: z.string().min(1),
  slot: z.enum(["Fajr", "Zuhr", "Maghrib"]),
  azaanDateTime: z.string().datetime(),
});

export const rejectionSchema = z.object({
  reason: z.string().min(5, "Reason must be at least 5 characters"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type AzaanApplicationInput = z.infer<typeof azaanApplicationSchema>;
export type AssignmentInput = z.infer<typeof assignmentSchema>;
export type RejectionInput = z.infer<typeof rejectionSchema>;
