import { UserRoleSchema } from "@retaileye/shared"
import { z } from "zod"

export const adminSearchSchema = z.object({
  q: z.string().optional().catch(undefined),
})

export const usersSearchSchema = z.object({
  q: z.string().optional().catch(undefined),
  role: UserRoleSchema.optional().catch(undefined),
})

export type AdminSearch = z.infer<typeof adminSearchSchema>
export type UsersSearch = z.infer<typeof usersSearchSchema>
