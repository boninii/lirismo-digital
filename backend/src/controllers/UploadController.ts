import type { FastifyRequest, FastifyReply } from 'fastify'

import { uploadFileToStorage } from '../services/upload_service.js'

export async function uploadFile(request_data: FastifyRequest, response_handler: FastifyReply) {

  const uploaded_file = await (request_data as any).file()

  if (!uploaded_file) {

    return response_handler.status(400).send({ error: 'Nenhum arquivo enviado.' })

  }

  const file_buffer = await uploaded_file.toBuffer()

  const result_data = await uploadFileToStorage({

    filename: uploaded_file.filename,

    mimetype: uploaded_file.mimetype,

    file_buffer: file_buffer

  })

  if (!result_data.ok) {

    return response_handler.status(500).send({ error: result_data.error })

  }

  return response_handler.status(201).send({ file_url: result_data.file_url })

}
