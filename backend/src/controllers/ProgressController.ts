import type { FastifyRequest, FastifyReply } from 'fastify'

import { progress_param_schema, upsert_progress_schema } from '../schemas/progress_schemas.js'

import * as progress_service from '../services/progress_service.js'

export async function getProgress(request_data: FastifyRequest, response_handler: FastifyReply) {

  const user_id = (request_data.user as any).user_id

  const parsed_params = progress_param_schema.parse(request_data.params)

  const result_data = await progress_service.findProgress(user_id, parsed_params.livro_id)

  if (!result_data.ok) {

    return response_handler.status(result_data.status).send({ error: result_data.error })

  }

  return response_handler.send({ progress: result_data.progress })

}

export async function putProgress(request_data: FastifyRequest, response_handler: FastifyReply) {

  const user_id = (request_data.user as any).user_id

  const parsed_params = progress_param_schema.parse(request_data.params)

  const parsed_body = upsert_progress_schema.parse(request_data.body)

  const result_data = await progress_service.upsertProgress(user_id, parsed_params.livro_id, parsed_body)

  if (!result_data.ok) {

    return response_handler.status(result_data.status).send({ error: result_data.error })

  }

  return response_handler.send({ progress: result_data.progress })

}
