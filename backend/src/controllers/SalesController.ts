import type { FastifyRequest, FastifyReply } from 'fastify'

import * as sales_service from '../services/sales_service.js'

export async function getSalesDashboard(request_data: FastifyRequest, response_handler: FastifyReply) {

  const user_id = (request_data.user as any).user_id

  const user_role = (request_data.user as any).role

  if (user_role === 'ADMIN') {

    const data_value = await sales_service.findSalesForAdmin()

    return response_handler.send({ scope: 'admin', ...data_value })

  }

  if (user_role === 'AUTHOR') {

    const data_value = await sales_service.findSalesForAuthor(user_id)

    return response_handler.send({ scope: 'author', ...data_value })

  }

  return response_handler.status(403).send({ error: 'Acesso negado' })

}
