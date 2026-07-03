import { z } from 'zod'

export const create_category_schema = z.object({

  nome: z.string().min(1)

})

export type CreateCategoryInput = z.infer<typeof create_category_schema>
