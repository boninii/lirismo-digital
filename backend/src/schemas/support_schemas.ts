import { z } from 'zod'

export const create_support_schema = z.object({

  assunto: z.string().min(1).max(120).optional(),

  corpo: z.string().min(5).max(2000)

})

export type CreateSupportInput = z.infer<typeof create_support_schema>
