import type { FastifyInstance } from 'fastify'

import fastify_multipart from '@fastify/multipart'

export async function registerMultipart(server: FastifyInstance) {

  await server.register(fastify_multipart)

}
