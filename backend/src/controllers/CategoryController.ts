import type { FastifyRequest, FastifyReply } from 'fastify'

import { create_category_schema } from '../schemas/category_schemas.js'

import * as category_service from '../services/category_service.js'

export async function getAllCategories(_request_data: FastifyRequest, response_handler: FastifyReply) {

  const all_categories = await category_service.findAllCategories()

  return response_handler.send(all_categories)

}

export async function createCategory(request_data: FastifyRequest, response_handler: FastifyReply) {

  const parsed_body = create_category_schema.parse(request_data.body)

  const new_category = await category_service.createCategory(parsed_body)

  return response_handler.status(201).send(new_category)

}
