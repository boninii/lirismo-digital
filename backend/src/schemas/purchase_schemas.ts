import { z } from 'zod'

export const create_purchase_schema = z.object({

  user_id: z.string().uuid(),

  book_id: z.string().uuid()

})

export type CreatePurchaseInput = z.infer<typeof create_purchase_schema>
