import type { FastifyRequest, FastifyReply } from 'fastify'

import { livro_id_query_schema, upsert_review_schema } from '../schemas/review_schemas.js'

import * as review_service from '../services/review_service.js'

export async function getReviewSummary(request_data: FastifyRequest, response_handler: FastifyReply) {

  const parsed_query = livro_id_query_schema.parse(request_data.query)

  const requesting_user_id = (request_data.user as any)?.user_id || null

  const summary = await review_service.findReviewSummary(parsed_query.livro_id, requesting_user_id)

  return response_handler.send(summary)

}

export async function putReview(request_data: FastifyRequest, response_handler: FastifyReply) {

  const user_id = (request_data.user as any).user_id

  const parsed_body = upsert_review_schema.parse(request_data.body)

  const result_data = await review_service.upsertReview(user_id, parsed_body)

  if (!result_data.ok) {

    return response_handler.status(result_data.status).send({ error: result_data.error })

  }

  return response_handler.send({ review: result_data.review })

}
