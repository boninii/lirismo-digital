import type { FastifyRequest, FastifyReply } from 'fastify'

export async function authenticateRequest(request_data: FastifyRequest, response_handler: FastifyReply) {

  try {

    await request_data.jwtVerify()

  }
  catch (error_info) {

    return response_handler.status(401).send({ error: 'Token inválido ou ausente' })

  }

}

export async function softAuthenticate(request_data: FastifyRequest, _response_handler: FastifyReply) {

  try {

    await request_data.jwtVerify()

  }
  catch (_error_info) {

    return

  }

}
