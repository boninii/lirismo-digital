import { z } from 'zod'

export const create_author_request_schema = z.object({

  motivo: z.string().min(1)

})

export const update_author_request_schema = z.object({

  status: z.enum(['PENDENTE', 'APROVADA', 'REJEITADA'])

})

export const author_request_param_schema = z.object({

  id: z.string().uuid()

})

export type CreateAuthorRequestInput = z.infer<typeof create_author_request_schema>

export type UpdateAuthorRequestInput = z.infer<typeof update_author_request_schema>
