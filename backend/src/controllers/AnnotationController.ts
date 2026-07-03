import type { FastifyRequest, FastifyReply } from 'fastify'

import { annotation_id_param_schema, list_annotations_query_schema, create_annotation_schema, update_annotation_schema } from '../schemas/annotation_schemas.js'

import * as annotation_service from '../services/annotation_service.js'

export async function listAnnotations(request_data: FastifyRequest, response_handler: FastifyReply) {

  const user_id = (request_data.user as any).user_id

  const parsed_query = list_annotations_query_schema.parse(request_data.query)

  const result_data = await annotation_service.listAnnotations(user_id, parsed_query.livro_id)

  if (!result_data.ok) {

    return response_handler.status(result_data.status).send({ error: result_data.error })

  }

  return response_handler.send({ items: result_data.items })

}

export async function createAnnotation(request_data: FastifyRequest, response_handler: FastifyReply) {

  const user_id = (request_data.user as any).user_id

  const parsed_body = create_annotation_schema.parse(request_data.body)

  const result_data = await annotation_service.createAnnotation(user_id, parsed_body)

  if (!result_data.ok) {

    return response_handler.status(result_data.status).send({ error: result_data.error })

  }

  return response_handler.status(201).send({ annotation: result_data.annotation })

}

export async function updateAnnotation(request_data: FastifyRequest, response_handler: FastifyReply) {

  const user_id = (request_data.user as any).user_id

  const parsed_params = annotation_id_param_schema.parse(request_data.params)

  const parsed_body = update_annotation_schema.parse(request_data.body)

  const result_data = await annotation_service.updateAnnotation(user_id, parsed_params.id, parsed_body)

  if (!result_data.ok) {

    return response_handler.status(result_data.status).send({ error: result_data.error })

  }

  return response_handler.send({ annotation: result_data.annotation })

}

export async function deleteAnnotation(request_data: FastifyRequest, response_handler: FastifyReply) {

  const user_id = (request_data.user as any).user_id

  const parsed_params = annotation_id_param_schema.parse(request_data.params)

  const result_data = await annotation_service.removeAnnotation(user_id, parsed_params.id)

  if (!result_data.ok) {

    return response_handler.status(result_data.status).send({ error: result_data.error })

  }

  return response_handler.status(204).send()

}
