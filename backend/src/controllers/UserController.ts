import type { FastifyRequest, FastifyReply } from 'fastify'

import { create_user_schema, login_user_schema, update_profile_schema, user_id_param_schema } from '../schemas/user_schemas.js'

import * as user_service from '../services/user_service.js'

export async function createUser(request_data: FastifyRequest, response_handler: FastifyReply) {

  const parsed_body = create_user_schema.parse(request_data.body)

  const new_user = await user_service.createUser(parsed_body)

  return response_handler.status(201).send(new_user)

}

export async function getAllUsers(_request_data: FastifyRequest, response_handler: FastifyReply) {

  const all_users = await user_service.findAllUsers()

  return response_handler.send(all_users)

}

export async function loginUser(request_data: FastifyRequest, response_handler: FastifyReply) {

  const parsed_body = login_user_schema.parse(request_data.body)

  const validation_result = await user_service.validateLogin(parsed_body)

  if (!validation_result.ok) {

    return response_handler.status(validation_result.status).send({ error: validation_result.error })

  }

  const access_token = await response_handler.jwtSign({

    user_id: validation_result.user.id,

    role: validation_result.user.role

  })

  return response_handler.send({

    token: access_token,

    user: validation_result.user

  })

}

export async function getUserShelf(request_data: FastifyRequest, response_handler: FastifyReply) {

  const logged_user_id = (request_data.user as any).user_id

  const user_purchases = await user_service.findUserShelf(logged_user_id)

  return response_handler.send(user_purchases)

}

export async function getUserOwnedBookIds(request_data: FastifyRequest, response_handler: FastifyReply) {

  const logged_user_id = (request_data.user as any).user_id

  const owned_ids = await user_service.findUserOwnedBookIds(logged_user_id)

  return response_handler.send({ owned_ids })

}

export async function getUserAllPurchases(request_data: FastifyRequest, response_handler: FastifyReply) {

  const logged_user_id = (request_data.user as any).user_id

  const purchases = await user_service.findUserAllPurchases(logged_user_id)

  return response_handler.send({ items: purchases })

}

export async function updateUserProfile(request_data: FastifyRequest, response_handler: FastifyReply) {

  const logged_user_id = (request_data.user as any).user_id

  const parsed_body = update_profile_schema.parse(request_data.body)

  const updated_user = await user_service.updateUserProfile(logged_user_id, parsed_body)

  return response_handler.send(updated_user)

}

export async function toggleUserActive(request_data: FastifyRequest, response_handler: FastifyReply) {

  const parsed_params = user_id_param_schema.parse(request_data.params)

  const result_data = await user_service.toggleUserActive(parsed_params.id)

  if (!result_data.ok) {

    return response_handler.status(result_data.status).send({ error: result_data.error })

  }

  return response_handler.send({ ativo: result_data.ativo })

}
