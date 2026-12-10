import { z } from "zod"

export const managerAlertsSearchSchema = z.object({
  q: z.string().optional().catch(undefined),
})

export type ManagerAlertsSearch = z.infer<typeof managerAlertsSearchSchema>
