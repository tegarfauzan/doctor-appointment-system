import { z } from "zod";

export const ALLOWED_PROOF_TYPES: readonly string[] = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export const checkoutSchema = z.object({
  patient_name: z
    .string()
    .trim()
    .min(2, { message: "Full name is required" })
    .max(255),
  patient_phone: z
    .string()
    .trim()
    .min(8, { message: "WhatsApp number is required" })
    .max(25)
    .refine((val) => val.replace(/\D/g, "").length >= 8, {
      message: "WhatsApp number must contain at least 8 digits",
    }),
  patient_gender: z.enum(["Male", "Female"], {
    message: "Please choose gender",
  }),
  proof: z
    .instanceof(File, { message: "Proof of payment is required" })
    .refine((file) => file.size <= 2 * 1024 * 1024, {
      message: "File must be less than 2MB",
    })
    .refine((file) => ALLOWED_PROOF_TYPES.includes(file.type), {
      message: "Only JPEG, PNG, or WebP images are allowed",
    }),
});

export type CheckoutFormData = z.infer<typeof checkoutSchema>;
