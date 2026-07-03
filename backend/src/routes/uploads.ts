import type { FastifyInstance } from 'fastify'

import { authenticateRequest } from '../middlewares/auth.js'

import { uploadFile } from '../controllers/UploadController.js'

export async function uploadRoutes(server: FastifyInstance) {

  server.post('/', {

    preHandler: authenticateRequest,

    schema: {

      tags: ['Uploads'],

      summary: 'Upload de arquivo (imagem ou PDF) para o storage',

      security: [{ bearerAuth: [] }],

      consumes: ['multipart/form-data']

    }

  }, uploadFile)

}
