import type { FastifyRequest, FastifyReply } from 'fastify'

import { create_purchase_schema } from '../schemas/purchase_schemas.js'

import * as purchase_service from '../services/purchase_service.js'

export async function createPurchase(request_data: FastifyRequest, response_handler: FastifyReply) {

  const parsed_body = create_purchase_schema.parse(request_data.body)

  const new_purchase = await purchase_service.createPurchase(parsed_body)

  return response_handler.status(201).send(new_purchase)

}

export async function getAllPurchases(_request_data: FastifyRequest, response_handler: FastifyReply) {

  const all_purchases = await purchase_service.findAllPurchases()

  return response_handler.send(all_purchases)

}
