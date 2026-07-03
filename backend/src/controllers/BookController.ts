import type { FastifyRequest, FastifyReply } from 'fastify'

import { create_book_schema, update_book_status_schema, book_id_param_schema } from '../schemas/book_schemas.js'

import * as book_service from '../services/book_service.js'

export async function getAllBooks(_request_data: FastifyRequest, response_handler: FastifyReply) {

  const all_books = await book_service.findApprovedBooks()

  return response_handler.send(all_books)

}

export async function getFeaturedBook(_request_data: FastifyRequest, response_handler: FastifyReply) {

  const featured_book = await book_service.findFeaturedBook()

  return response_handler.send({ book: featured_book })

}

export async function putFeaturedBook(request_data: FastifyRequest, response_handler: FastifyReply) {

  const user_role = (request_data.user as any).role

  if (user_role !== 'ADMIN') {

    return response_handler.status(403).send({ error: 'Apenas administradores' })

  }

  const parsed_params = book_id_param_schema.parse(request_data.params)

  const updated_record = await book_service.setFeaturedBook(parsed_params.id)

  return response_handler.send({ book: updated_record })

}

export async function deleteFeaturedBook(request_data: FastifyRequest, response_handler: FastifyReply) {

  const user_role = (request_data.user as any).role

  if (user_role !== 'ADMIN') {

    return response_handler.status(403).send({ error: 'Apenas administradores' })

  }

  await book_service.clearFeaturedBook()

  return response_handler.status(204).send()

}

export async function getAllBooksAdmin(_request_data: FastifyRequest, response_handler: FastifyReply) {

  const all_books = await book_service.findAllBooksAdmin()

  return response_handler.send(all_books)

}

export async function createBook(request_data: FastifyRequest, response_handler: FastifyReply) {

  const logged_user_id = (request_data.user as any).user_id

  const parsed_body = create_book_schema.parse(request_data.body)

  const new_book = await book_service.createBook(logged_user_id, parsed_body)

  return response_handler.status(201).send(new_book)

}

export async function getBookSubmissions(request_data: FastifyRequest, response_handler: FastifyReply) {

  const user_role = (request_data.user as any).role

  const user_id = (request_data.user as any).user_id

  const submissions = await book_service.findBookSubmissions(user_role, user_id)

  return response_handler.send(submissions)

}

export async function updateBookStatus(request_data: FastifyRequest, response_handler: FastifyReply) {

  const parsed_params = book_id_param_schema.parse(request_data.params)

  const parsed_body = update_book_status_schema.parse(request_data.body)

  const updated_book = await book_service.updateBookStatus(parsed_params.id, parsed_body)

  return response_handler.send(updated_book)

}

export async function getBookById(request_data: FastifyRequest, response_handler: FastifyReply) {

  const parsed_params = book_id_param_schema.parse(request_data.params)

  const result_data = await book_service.findBookDetail(parsed_params.id)

  if (!result_data.ok) {

    return response_handler.status(result_data.status).send({ error: result_data.error })

  }

  return response_handler.send({ book: result_data.book, related: result_data.related })

}
