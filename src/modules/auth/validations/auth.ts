import {z} from "zod";

export const registerSchema = z.object({
    name: z.string().trim().min(2).max(20),
    email:z.email().trim(),
    password:z.string().min(8).max(128)
})

export const loginSchema = z.object({
    email:z.email().trim(),
    password:z.string().min(8).max(128)
})

type RegisterInput  = z.infer<typeof registerSchema>
type LoginInput  = z.infer<typeof loginSchema>