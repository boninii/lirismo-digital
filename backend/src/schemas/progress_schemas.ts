import { z } from 'zod'

export const progress_param_schema = z.object({

  livro_id: z.string().uuid()

})

export const upsert_progress_schema = z.object({

  last_page: z.number().int().min(1).optional(),

  total_pages: z.number().int().min(1).optional(),

  finished: z.boolean().optional()

}).refine((value_obj) => {

  return value_obj.last_page !== undefined || value_obj.total_pages !== undefined || value_obj.finished !== undefined

}, { message: 'Informe pelo menos um campo: last_page, total_pages ou finished' })

export type UpsertProgressInput = z.infer<typeof upsert_progress_schema>
