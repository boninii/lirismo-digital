import type { FastifyRequest, FastifyReply } from 'fastify'

import { create_support_schema } from '../schemas/support_schemas.js'

import * as support_service from '../services/support_service.js'

export async function postSupportMessage(request_data: FastifyRequest, response_handler: FastifyReply) {

  const user_id = (request_data.user as any).user_id

  const parsed_body = create_support_schema.parse(request_data.body)

  const created_record = await support_service.createSupportMessage(user_id, parsed_body)

  return response_handler.status(201).send({ message: created_record })

}

export async function getMySupportMessages(request_data: FastifyRequest, response_handler: FastifyReply) {

  const user_id = (request_data.user as any).user_id

  const items = await support_service.listUserSupportMessages(user_id)

  return response_handler.send({ items })

}
