import type { FastifyRequest, FastifyReply } from 'fastify'

import { livro_id_query_schema, comment_id_param_schema, create_comment_schema } from '../schemas/comment_schemas.js'

import * as comment_service from '../services/comment_service.js'

export async function getComments(request_data: FastifyRequest, response_handler: FastifyReply) {

  const parsed_query = livro_id_query_schema.parse(request_data.query)

  const items = await comment_service.listComments(parsed_query.livro_id)

  return response_handler.send({ items })

}

export async function postComment(request_data: FastifyRequest, response_handler: FastifyReply) {

  const user_id = (request_data.user as any).user_id

  const parsed_body = create_comment_schema.parse(request_data.body)

  const result_data = await comment_service.createComment(user_id, parsed_body)

  if (!result_data.ok) {

    return response_handler.status(result_data.status).send({ error: result_data.error })

  }

  return response_handler.status(201).send({ comment: result_data.comment })

}

export async function deleteComment(request_data: FastifyRequest, response_handler: FastifyReply) {

  const user_id = (request_data.user as any).user_id

  const parsed_params = comment_id_param_schema.parse(request_data.params)

  const result_data = await comment_service.removeComment(user_id, parsed_params.id)

  if (!result_data.ok) {

    return response_handler.status(result_data.status).send({ error: result_data.error })

  }

  return response_handler.status(204).send()

}
