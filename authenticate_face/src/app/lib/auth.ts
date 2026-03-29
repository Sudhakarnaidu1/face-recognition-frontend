import { z } from "zod";

export const SigninSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters long"),
});

export const SignupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters long"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters long"),
});

export type SigninFormValues = z.infer<typeof SigninSchema>;
export type SignupFormValues = z.infer<typeof SignupSchema>;