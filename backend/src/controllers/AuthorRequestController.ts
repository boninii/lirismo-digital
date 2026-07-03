import type { FastifyRequest, FastifyReply } from 'fastify'

import { create_author_request_schema, update_author_request_schema, author_request_param_schema } from '../schemas/author_request_schemas.js'

import * as author_request_service from '../services/author_request_service.js'

export async function createAuthorRequest(request_data: FastifyRequest, response_handler: FastifyReply) {

  const user_id = (request_data.user as any).user_id

  const parsed_body = create_author_request_schema.parse(request_data.body)

  const new_request = await author_request_service.createAuthorRequest(user_id, parsed_body)

  return response_handler.status(201).send(new_request)

}

export async function getAllAuthorRequests(_request_data: FastifyRequest, response_handler: FastifyReply) {

  const requests_list = await author_request_service.findAllAuthorRequests()

  return response_handler.send(requests_list)

}

export async function getMyAuthorRequest(request_data: FastifyRequest, response_handler: FastifyReply) {

  const user_id = (request_data.user as any).user_id

  const request_data_found = await author_request_service.findMyAuthorRequest(user_id)

  return response_handler.send(request_data_found)

}

export async function updateAuthorRequestStatus(request_data: FastifyRequest, response_handler: FastifyReply) {

  const parsed_params = author_request_param_schema.parse(request_data.params)

  const parsed_body = update_author_request_schema.parse(request_data.body)

  const updated_request = await author_request_service.updateAuthorRequestStatus(parsed_params.id, parsed_body)

  return response_handler.send(updated_request)

}
