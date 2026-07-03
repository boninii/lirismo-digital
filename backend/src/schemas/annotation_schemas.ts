import { z } from 'zod'

export const annotation_id_param_schema = z.object({

  id: z.string().uuid()

})

export const list_annotations_query_schema = z.object({

  livro_id: z.string().uuid()

})

export const create_annotation_schema = z.object({

  livro_id: z.string().uuid(),

  page_number: z.number().int().min(1),

  highlight_text: z.string().min(1).max(2000),

  note_text: z.string().max(2000).nullable().optional(),

  color: z.string().min(1).max(20).optional()

})

export const update_annotation_schema = z.object({

  highlight_text: z.string().min(1).max(2000).optional(),

  note_text: z.string().max(2000).nullable().optional(),

  color: z.string().min(1).max(20).optional()

})

export type CreateAnnotationInput = z.infer<typeof create_annotation_schema>

export type UpdateAnnotationInput = z.infer<typeof update_annotation_schema>
