import type { FastifyRequest, FastifyReply } from 'fastify'

import { create_checkout_schema, compra_id_param_schema } from '../schemas/payment_schemas.js'

import * as payment_service from '../services/payment_service.js'

export async function createCheckout(request_data: FastifyRequest, response_handler: FastifyReply) {

  const user_id = (request_data.user as any).user_id

  const parsed_body = create_checkout_schema.parse(request_data.body)

  const result_data = await payment_service.createCheckoutForBook({

    user_id: user_id,

    livro_id: parsed_body.livro_id

  })

  if (!result_data.ok) {

    return response_handler.status(result_data.status).send({ error: result_data.error })

  }

  return response_handler.status(201).send({

    compra_id: result_data.compra_id,

    payment_id: result_data.payment_id,

    payment_url: result_data.payment_url

  })

}

export async function getPaymentStatus(request_data: FastifyRequest, response_handler: FastifyReply) {

  const parsed_params = compra_id_param_schema.parse(request_data.params)

  const result_data = await payment_service.syncCompraStatus(parsed_params.id)

  if (!result_data.ok) {

    return response_handler.status(result_data.status).send({ error: result_data.error })

  }

  return response_handler.send({ status: result_data.status })

}

export async function paymentWebhook(request_data: FastifyRequest, response_handler: FastifyReply) {

  const result_data = await payment_service.handleAbacateWebhook(request_data.body)

  if (!result_data.ok) {

    return response_handler.status(400).send({ error: result_data.error })

  }

  return response_handler.send({ ok: true })

}
