import React from 'react'

import Link from 'next/link'

interface BookData {

  id: string

  titulo: string

  preco: number

  capa?: string | null

  autor?: { nome: string }

  categoria?: { nome: string }

}

interface BookCardProps {

  book_info: BookData

}

const BookCard: React.FC<BookCardProps> = ({ book_info }) => {

  const formatted_price = Number(book_info.preco).toFixed(2).replace('.', ',')

  const category_label = book_info.categoria?.nome || 'Geral'

  const author_label = book_info.autor?.nome || 'Autor desconhecido'

  return (

    <Link

      href={`/book/${book_info.id}`}

      className="group flex cursor-pointer flex-col gap-4 outline-none"

    >

      <div

        className={[

          'relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-border/60 bg-secondary/40',

          'transition-transform duration-[var(--duration-base)] ease-[var(--ease-out-quart)]',

          'group-hover:-translate-y-1 group-focus-visible:-translate-y-1'

        ].join(' ')}

      >

        {book_info.capa ? (

          <img

            src={book_info.capa}

            alt={book_info.titulo}

            loading='lazy'

            className="h-full w-full object-cover"

          />

        ) : (

          <div className="grid h-full w-full place-items-center bg-gradient-to-br from-secondary to-muted">

            <span className="font-display text-3xl text-muted-foreground/70">

              {book_info.titulo.charAt(0)}

            </span>

          </div>

        )}

        <div className="absolute left-3 top-3 rounded-full bg-background/85 px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-foreground/70 backdrop-blur">

          {category_label}

        </div>

      </div>

      <div className="flex flex-col gap-1.5">

        <h3 className="font-display text-[19px] leading-[1.15] text-foreground transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] group-hover:text-primary">

          {book_info.titulo}

        </h3>

        <p className="text-[13px] text-muted-foreground">

          por <span className="text-foreground/85">{author_label}</span>

        </p>

        <div className="mt-1 flex items-baseline gap-1.5">

          <span className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">

            R$

          </span>

          <span className="font-display text-[20px] text-foreground">

            {formatted_price}

          </span>

        </div>

      </div>

    </Link>

  )

}

export default BookCard
