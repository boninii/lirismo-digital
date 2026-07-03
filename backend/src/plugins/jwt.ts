import type { FastifyInstance } from 'fastify'

import fastify_jwt from '@fastify/jwt'

export async function registerJwt(server: FastifyInstance) {

  await server.register(fastify_jwt, {

    secret: process.env.JWT_SECRET as string

  })

}
