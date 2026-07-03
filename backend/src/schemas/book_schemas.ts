import { z } from 'zod'

export const create_book_schema = z.object({

  title: z.string().min(1),

  synopsis: z.string().min(1),

  category_id: z.string().uuid(),

  price: z.number().nonnegative(),

  cover: z.string().url().optional().nullable(),

  pdf_content: z.string().url(),

  pages: z.union([z.number(), z.string()]).optional().nullable(),

  publisher: z.string().optional().nullable(),

  language: z.string().optional().nullable(),

  publication_year: z.union([z.number(), z.string()]).optional().nullable()

})

export const update_book_status_schema = z.object({

  status: z.enum(['PENDENTE', 'APROVADO', 'REJEITADO'])

})

export const book_id_param_schema = z.object({

  id: z.string().uuid()

})

export type CreateBookInput = z.infer<typeof create_book_schema>

export type UpdateBookStatusInput = z.infer<typeof update_book_status_schema>
