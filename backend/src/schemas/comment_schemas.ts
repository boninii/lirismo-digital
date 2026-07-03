import { z } from 'zod'

export const livro_id_query_schema = z.object({

  livro_id: z.string().uuid()

})

export const comment_id_param_schema = z.object({

  id: z.string().uuid()

})

export const create_comment_schema = z.object({

  livro_id: z.string().uuid(),

  body: z.string().min(1).max(1000)

})

export type CreateCommentInput = z.infer<typeof create_comment_schema>
