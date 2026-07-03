import { prisma_client } from '../lib/prisma.js'

export async function findSalesForAdmin() {

  const records = await prisma_client.compra.findMany({

    where: { status: 'APROVADA' },

    orderBy: { paid_at: 'desc' },

    include: {

      usuario: { select: { id: true, nome: true, email: true } },

      livro: {

        select: {

          id: true,

          titulo: true,

          preco: true,

          autor: { select: { id: true, nome: true } }

        }

      }

    }

  })

  let total_revenue = 0

  records.forEach((entry) => {

    total_revenue = total_revenue + Number(entry.livro?.preco || 0)

  })

  return {

    items: records,

    summary: {

      total_sales: records.length,

      total_revenue: Number(total_revenue.toFixed(2))

    }

  }

}

export async function findSalesForAuthor(author_id: string) {

  const records = await prisma_client.compra.findMany({

    where: {

      status: 'APROVADA',

      livro: { autor_id: author_id }

    },

    orderBy: { paid_at: 'desc' },

    include: {

      usuario: { select: { id: true, nome: true, email: true } },

      livro: { select: { id: true, titulo: true, preco: true } }

    }

  })

  let total_revenue = 0

  const per_book_map = new Map<string, { titulo: string; count: number; revenue: number }>()

  records.forEach((entry) => {

    const price_value = Number(entry.livro?.preco || 0)

    total_revenue = total_revenue + price_value

    const livro_id = entry.livro?.id || 'unknown'

    const existing = per_book_map.get(livro_id)

    if (existing) {

      existing.count = existing.count + 1

      existing.revenue = existing.revenue + price_value

    }
    else {

      per_book_map.set(livro_id, {

        titulo: entry.livro?.titulo || 'Sem título',

        count: 1,

        revenue: price_value

      })

    }

  })

  const top_books = Array.from(per_book_map.entries()).map(([book_id, value]) => ({

    livro_id: book_id,

    titulo: value.titulo,

    count: value.count,

    revenue: Number(value.revenue.toFixed(2))

  })).sort((a, b) => b.count - a.count)

  return {

    items: records,

    summary: {

      total_sales: records.length,

      total_revenue: Number(total_revenue.toFixed(2)),

      top_books: top_books

    }

  }

}
