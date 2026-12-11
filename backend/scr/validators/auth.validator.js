import { z } from "zod"

export const registerSchema = z.object({
    fullName: z
        .string({ required_error: "Full name is required" })
        .trim()
        .min(2, "Full name must be at least 2 characters")
        .max(100, "Full name cannot exceed 100 characters"),
    email: z
        .string({ required_error: "Email is required" })
        .trim()
        .email("Invalid email address")
        .toLowerCase(),
    password: z
        .string({ required_error: "Password is required" })
        .min(6, "Password must be at least 6 characters")
        .max(128, "Password cannot exceed 128 characters")
})

export const loginSchema = z.object({
    email: z
        .string({ required_error: "Email is required" })
        .trim()
        .email("Invalid email address")
        .toLowerCase(),
    password: z
        .string({ required_error: "Password is required" })
        .min(1, "Password is required")
})

export const updateProfileSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters").optional(),
  name: z.string().min(2, "Name must be at least 2 characters").optional(), // To handle frontend discrepancy
}).refine(data => data.fullName || data.name, { message: "Name is required" })

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(6, "Current password must be at least 6 characters"),
  newPassword: z.string().min(6, "New password must be at least 6 characters"),
})
