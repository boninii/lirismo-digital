import type { FastifyRequest, FastifyReply } from 'fastify'

import { z } from 'zod'

import * as author_service from '../services/author_service.js'

const author_id_param_schema = z.object({

  id: z.string().uuid()

})

export async function getAuthorPublicProfile(request_data: FastifyRequest, response_handler: FastifyReply) {

  const parsed_params = author_id_param_schema.parse(request_data.params)

  const result_data = await author_service.findAuthorPublicProfile(parsed_params.id)

  if (!result_data.ok) {

    return response_handler.status(result_data.status).send({ error: result_data.error })

  }

  return response_handler.send({

    author: result_data.author,

    books: result_data.books,

    stats: result_data.stats

  })

}
