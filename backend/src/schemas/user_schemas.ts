import { z } from 'zod'

export const create_user_schema = z.object({

  name: z.string().min(2),

  email: z.string().email(),

  password: z.string().min(6)

})

export const login_user_schema = z.object({

  email: z.string().email(),

  password: z.string().min(1)

})

export const update_profile_schema = z.object({

  name: z.string().min(2).optional(),

  phone: z.string().optional(),

  address: z.string().optional(),

  avatar_url: z.string().url().optional().nullable()

})

export const user_id_param_schema = z.object({

  id: z.string().uuid()

})

export type CreateUserInput = z.infer<typeof create_user_schema>

export type LoginUserInput = z.infer<typeof login_user_schema>

export type UpdateProfileInput = z.infer<typeof update_profile_schema>
