import { prisma_client } from '../lib/prisma.js'

export async function findAuthorPublicProfile(author_id: string) {

  const user_record = await prisma_client.usuario.findUnique({

    where: { id: author_id },

    select: { id: true, nome: true, avatar: true, bio: true, role: true, ativo: true, createdAt: true }

  })

  if (!user_record || !user_record.ativo) {

    return { ok: false as const, error: 'Autor não encontrado', status: 404 }

  }

  if (user_record.role !== 'AUTHOR' && user_record.role !== 'ADMIN') {

    return { ok: false as const, error: 'Este usuário não publica livros', status: 404 }

  }

  const books_published = await prisma_client.livro.findMany({

    where: { autor_id: author_id, status: 'APROVADO' },

    include: {

      categoria: { select: { id: true, nome: true } }

    },

    orderBy: { createdAt: 'desc' }

  })

  const livro_ids = books_published.map((entry) => entry.id)

  const unique_readers = livro_ids.length === 0 ? 0 : await prisma_client.compra.findMany({

    where: { livro_id: { in: livro_ids }, status: 'APROVADA' },

    distinct: ['usuario_id'],

    select: { usuario_id: true }

  }).then((records_list) => records_list.length)

  const reviews_aggregated = livro_ids.length === 0 ? null : await prisma_client.avaliacao.aggregate({

    where: { livro_id: { in: livro_ids } },

    _avg: { estrelas: true },

    _count: { _all: true }

  })

  return {

    ok: true as const,

    author: user_record,

    books: books_published,

    stats: {

      books_count: books_published.length,

      unique_readers: unique_readers,

      reviews_average: reviews_aggregated?._avg.estrelas ? Number(reviews_aggregated._avg.estrelas.toFixed(2)) : 0,

      reviews_count: reviews_aggregated?._count._all || 0

    }

  }

}
