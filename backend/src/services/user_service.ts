import bcrypt from 'bcryptjs'

import { prisma_client } from '../lib/prisma.js'

import type { CreateUserInput, LoginUserInput, UpdateProfileInput } from '../schemas/user_schemas.js'

export async function createUser(input_data: CreateUserInput) {

  const hashed_password = await bcrypt.hash(input_data.password, 10)

  const new_user = await prisma_client.usuario.create({

    data: {

      nome: input_data.name,

      email: input_data.email,

      senha: hashed_password

    }

  })

  return new_user

}

export async function findAllUsers() {

  return prisma_client.usuario.findMany()

}

export async function findUserByEmail(email_value: string) {

  return prisma_client.usuario.findUnique({

    where: { email: email_value }

  })

}

export async function validateLogin(input_data: LoginUserInput) {

  const existing_user = await findUserByEmail(input_data.email)

  if (!existing_user) {

    return { ok: false as const, error: 'Usuário não encontrado', status: 404 }

  }

  if (!existing_user.ativo) {

    return { ok: false as const, error: 'Conta desativada', status: 403 }

  }

  const is_password_valid = await bcrypt.compare(input_data.password, existing_user.senha)

  if (!is_password_valid) {

    return { ok: false as const, error: 'Senha incorreta', status: 401 }

  }

  return { ok: true as const, user: existing_user }

}

export async function findUserShelf(user_id: string) {

  const purchases = await prisma_client.compra.findMany({

    where: {

      usuario_id: user_id,

      status: 'APROVADA'

    },

    include: {

      livro: {

        include: {

          categoria: { select: { id: true, nome: true } }

        }

      }

    }

  })

  const livro_ids = purchases.map((entry) => entry.livro_id)

  const progress_records = await prisma_client.progressoLeitura.findMany({

    where: { usuario_id: user_id, livro_id: { in: livro_ids } }

  })

  const progress_by_livro = new Map(progress_records.map((entry) => [entry.livro_id, entry]))

  return purchases.map((entry) => ({

    ...entry,

    progress: progress_by_livro.get(entry.livro_id) || null

  }))

}

export async function findUserAllPurchases(user_id: string) {

  const purchases = await prisma_client.compra.findMany({

    where: { usuario_id: user_id },

    orderBy: { createdAt: 'desc' },

    include: {

      livro: {

        select: { id: true, titulo: true, capa: true, preco: true }

      }

    }

  })

  return purchases

}

export async function findUserOwnedBookIds(user_id: string) {

  const owned_records = await prisma_client.compra.findMany({

    where: {

      usuario_id: user_id,

      status: 'APROVADA'

    },

    select: { livro_id: true }

  })

  return owned_records.map((entry) => entry.livro_id)

}

export async function updateUserProfile(user_id: string, input_data: UpdateProfileInput) {

  const update_payload: Record<string, unknown> = {}

  if (input_data.name !== undefined) update_payload.nome = input_data.name

  if (input_data.phone !== undefined) update_payload.telefone = input_data.phone

  if (input_data.address !== undefined) update_payload.endereco = input_data.address

  if (input_data.avatar_url !== undefined && input_data.avatar_url !== null) update_payload.avatar = input_data.avatar_url

  return prisma_client.usuario.update({

    where: { id: user_id },

    data: update_payload

  })

}

export async function toggleUserActive(user_id: string) {

  const existing_user = await prisma_client.usuario.findUnique({

    where: { id: user_id }

  })

  if (!existing_user) {

    return { ok: false as const, error: 'Usuário não encontrado', status: 404 }

  }

  const updated_user = await prisma_client.usuario.update({

    where: { id: user_id },

    data: { ativo: !existing_user.ativo }

  })

  return { ok: true as const, ativo: updated_user.ativo }

}
