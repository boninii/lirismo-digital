import fastify from 'fastify'

import { ZodError } from 'zod'

import { registerCors } from './plugins/cors.js'

import { registerJwt } from './plugins/jwt.js'

import { registerMultipart } from './plugins/multipart.js'

import { registerSwagger } from './plugins/swagger.js'

import { authRoutes } from './routes/auth.js'

import { bookRoutes } from './routes/books.js'

import { userRoutes } from './routes/users.js'

import { purchaseRoutes } from './routes/purchases.js'

import { uploadRoutes } from './routes/uploads.js'

import { categoryRoutes } from './routes/categories.js'

import { authorRequestRoutes } from './routes/author_requests.js'

import { paymentRoutes } from './routes/payments.js'

import { progressRoutes } from './routes/progress.js'

import { annotationRoutes } from './routes/annotations.js'

import { reviewRoutes } from './routes/reviews.js'

import { commentRoutes } from './routes/comments.js'

import { authorRoutes } from './routes/authors.js'

import { supportRoutes } from './routes/support.js'

import { salesRoutes } from './routes/sales.js'

async function bootstrap() {

  const server = fastify({

    bodyLimit: 52428800

  })

  await registerSwagger(server)

  await registerCors(server)

  await registerJwt(server)

  await registerMultipart(server)

  server.setErrorHandler((error_info, _request_data, response_handler) => {

    if (error_info instanceof ZodError) {

      return response_handler.status(400).send({

        error: 'Erro de validação',

        issues: error_info.issues

      })

    }

    console.error('[ERROR]', error_info)

    return response_handler.status(500).send({ error: 'Erro interno do servidor' })

  })

  await server.register(authRoutes)

  await server.register(bookRoutes, { prefix: '/books' })

  await server.register(userRoutes, { prefix: '/users' })

  await server.register(purchaseRoutes, { prefix: '/purchases' })

  await server.register(uploadRoutes, { prefix: '/uploads' })

  await server.register(categoryRoutes, { prefix: '/categories' })

  await server.register(authorRequestRoutes, { prefix: '/author-requests' })

  await server.register(paymentRoutes, { prefix: '/payments' })

  await server.register(progressRoutes, { prefix: '/progress' })

  await server.register(annotationRoutes, { prefix: '/annotations' })

  await server.register(reviewRoutes, { prefix: '/reviews' })

  await server.register(commentRoutes, { prefix: '/comments' })

  await server.register(authorRoutes, { prefix: '/authors' })

  await server.register(supportRoutes, { prefix: '/support' })

  await server.register(salesRoutes, { prefix: '/sales' })

  server.get('/', {

    schema: {

      tags: ['Health'],

      summary: 'Healthcheck do servidor'

    }

  }, async () => {

    return { server_status: 'ON!' }

  })

  await server.listen({ port: 3333 })

  console.log('Servidor rodando em http://localhost:3333')

  console.log('Documentação em http://localhost:3333/docs')

}

bootstrap().catch((error_info) => {

  console.error(error_info)

  process.exit(1)

})
