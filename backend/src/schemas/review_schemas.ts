import { z } from 'zod'

export const livro_id_query_schema = z.object({

  livro_id: z.string().uuid()

})

export const upsert_review_schema = z.object({

  livro_id: z.string().uuid(),

  estrelas: z.number().int().min(1).max(5)

})

export type UpsertReviewInput = z.infer<typeof upsert_review_schema>
