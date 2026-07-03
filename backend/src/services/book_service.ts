import { prisma_client } from '../lib/prisma.js'

import type { CreateBookInput, UpdateBookStatusInput } from '../schemas/book_schemas.js'

export async function findApprovedBooks() {

  return prisma_client.livro.findMany({

    where: { status: 'APROVADO' },

    include: {

      autor: { select: { id: true, nome: true } },

      categoria: { select: { id: true, nome: true } }

    },

    orderBy: [{ livro_do_mes: 'desc' }, { createdAt: 'desc' }]

  })

}

export async function findFeaturedBook() {

  return prisma_client.livro.findFirst({

    where: { status: 'APROVADO', livro_do_mes: true },

    include: {

      autor: { select: { id: true, nome: true } },

      categoria: { select: { id: true, nome: true } }

    }

  })

}

export async function setFeaturedBook(book_id: string) {

  await prisma_client.livro.updateMany({

    where: { livro_do_mes: true },

    data: { livro_do_mes: false }

  })

  const updated_record = await prisma_client.livro.update({

    where: { id: book_id },

    data: { livro_do_mes: true }

  })

  return updated_record

}

export async function clearFeaturedBook() {

  await prisma_client.livro.updateMany({

    where: { livro_do_mes: true },

    data: { livro_do_mes: false }

  })

  return { ok: true as const }

}

export async function findAllBooksAdmin() {

  return prisma_client.livro.findMany({

    include: {

      autor: { select: { nome: true } },

      categoria: { select: { nome: true } }

    }

  })

}

export async function createBook(author_id: string, input_data: CreateBookInput) {

  return prisma_client.livro.create({

    data: {

      titulo: input_data.title,

      sinopse: input_data.synopsis,

      categoria_id: input_data.category_id,

      preco: input_data.price,

      capa: input_data.cover ?? null,

      pdf: input_data.pdf_content,

      autor_id: author_id,

      paginas: input_data.pages ? Number(input_data.pages) : null,

      editora: input_data.publisher ?? null,

      idioma: input_data.language ?? null,

      ano_publicacao: input_data.publication_year ? Number(input_data.publication_year) : null

    }

  })

}

export async function findBookSubmissions(user_role: string, user_id: string) {

  const where_clause = user_role === 'AUTHOR' ? { autor_id: user_id } : {}

  const submissions = await prisma_client.livro.findMany({

    where: where_clause,

    include: {

      autor: { select: { nome: true } },

      categoria: { select: { nome: true } }

    }

  })

  return submissions.map((entry) => ({

    id: entry.id,

    titulo: entry.titulo,

    sinopse: entry.sinopse,

    preco: entry.preco,

    capa: entry.capa,

    pdf: entry.pdf,

    status: entry.status,

    autor_id: entry.autor_id,

    autor: { nome: entry.autor.nome },

    categoria: { nome: entry.categoria.nome },

    created_at: entry.createdAt

  }))

}

export async function updateBookStatus(book_id: string, input_data: UpdateBookStatusInput) {

  return prisma_client.livro.update({

    where: { id: book_id },

    data: { status: input_data.status }

  })

}

export async function findBookDetail(book_id: string) {

  const book_data = await prisma_client.livro.findUnique({

    where: { id: book_id },

    include: {

      autor: { select: { nome: true } },

      categoria: { select: { id: true, nome: true } }

    }

  })

  if (!book_data) {

    return { ok: false as const, error: 'Livro não encontrado', status: 404 }

  }

  const related_books = await prisma_client.livro.findMany({

    where: {

      categoria_id: book_data.categoria_id,

      id: { not: book_id },

      status: 'APROVADO'

    },

    take: 2,

    include: {

      autor: { select: { nome: true } },

      categoria: { select: { nome: true } }

    }

  })

  return { ok: true as const, book: book_data, related: related_books }

}
