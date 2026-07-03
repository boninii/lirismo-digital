import { z } from 'zod'

export const create_checkout_schema = z.object({

  livro_id: z.string().uuid()

})

export const compra_id_param_schema = z.object({

  id: z.string().uuid()

})

export type CreateCheckoutInput = z.infer<typeof create_checkout_schema>
