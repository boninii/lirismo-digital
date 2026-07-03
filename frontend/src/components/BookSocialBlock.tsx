'use client'

import React, { useEffect, useState } from 'react'

import { Star, MessageCircle, Trash2, Loader2 } from 'lucide-react'

import { toast } from 'sonner'

import { useAuth } from '../contexts/auth_context'

import { useOwnedBooks } from '../hooks/useOwnedBooks'

import { fetchReviewSummary, saveReview, type ReviewSummary } from '../services/review_service'

import { fetchComments, createComment as createCommentApi, deleteComment as deleteCommentApi, type CommentItem } from '../services/comment_service'

interface BookSocialBlockProps {

  livro_id: string

  onLoadComplete?: () => void

}

const BookSocialBlock: React.FC<BookSocialBlockProps> = ({ livro_id, onLoadComplete }) => {

  const { is_authenticated, user } = useAuth() as any

  const { owned_set } = useOwnedBooks()

  const is_owner = owned_set.has(livro_id)

  const current_user_id = user?.id

  const [review_summary, setReviewSummary] = useState<ReviewSummary | null>(null)

  const [is_loading_reviews, setIsLoadingReviews] = useState<boolean>(true)

  const [hover_stars, setHoverStars] = useState<number>(0)

  const [is_saving_review, setIsSavingReview] = useState<boolean>(false)

  const [comments_list, setCommentsList] = useState<CommentItem[]>([])

  const [is_loading_comments, setIsLoadingComments] = useState<boolean>(true)

  const [comment_draft, setCommentDraft] = useState<string>('')

  const [is_posting_comment, setIsPostingComment] = useState<boolean>(false)

  const [deleting_comment_ids, setDeletingCommentIds] = useState<Set<string>>(new Set())

  useEffect(() => {

    let is_mounted = true

    const loadReviews = async () => {

      try {

        const data_value = await fetchReviewSummary(livro_id)

        if (is_mounted) {

          setReviewSummary(data_value)

        }

      }
      catch (error_info) {

        console.error('Erro ao carregar avaliações:', error_info)

      }
      finally {

        if (is_mounted) {

          setIsLoadingReviews(false)

        }

      }

    }

    const loadComments = async () => {

      try {

        const data_value = await fetchComments(livro_id)

        if (is_mounted) {

          setCommentsList(data_value.items)

        }

      }
      catch (error_info) {

        console.error('Erro ao carregar comentários:', error_info)

      }
      finally {

        if (is_mounted) {

          setIsLoadingComments(false)

        }

      }

    }

    Promise.all([loadReviews(), loadComments()]).then(() => {

      if (is_mounted && onLoadComplete) {

        onLoadComplete()

      }

    })

    return () => { is_mounted = false }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [livro_id])

  const handleStarClick = async (star_value: number) => {

    if (!is_authenticated) {

      toast.error('Faça login para avaliar.')

      return

    }

    if (!is_owner) {

      toast.error('Você precisa comprar o livro para avaliar.')

      return

    }

    if (review_summary?.user_review?.edited) {

      toast.error('Você já editou sua avaliação uma vez.')

      return

    }

    setIsSavingReview(true)

    try {

      const result_data = await saveReview(livro_id, star_value)

      const refreshed = await fetchReviewSummary(livro_id)

      setReviewSummary(refreshed)

      toast.success(result_data.review.edited ? 'Avaliação editada.' : 'Obrigado pela avaliação!')

    }
    catch (error_info: any) {

      console.error(error_info)

      const error_message = error_info?.response?.data?.error || 'Não foi possível salvar.'

      toast.error(error_message)

    }
    finally {

      setIsSavingReview(false)

    }

  }

  const handlePostComment = async () => {

    if (!is_authenticated) {

      toast.error('Faça login para comentar.')

      return

    }

    if (!is_owner) {

      toast.error('Você precisa comprar o livro para comentar.')

      return

    }

    if (!comment_draft.trim()) {

      toast.error('Escreva algo antes de enviar.')

      return

    }

    setIsPostingComment(true)

    try {

      const result_data = await createCommentApi(livro_id, comment_draft.trim())

      setCommentsList((previous_list) => [result_data.comment, ...previous_list])

      setCommentDraft('')

      toast.success('Comentário publicado.')

    }
    catch (error_info: any) {

      console.error(error_info)

      const error_message = error_info?.response?.data?.error || 'Não foi possível comentar.'

      toast.error(error_message)

    }
    finally {

      setIsPostingComment(false)

    }

  }

  const handleDeleteComment = async (comment_id: string) => {

    if (deleting_comment_ids.has(comment_id)) {

      return

    }

    setDeletingCommentIds((previous_set) => {

      const next_set = new Set(previous_set)

      next_set.add(comment_id)

      return next_set

    })

    try {

      await deleteCommentApi(comment_id)

      setCommentsList((previous_list) => previous_list.filter((entry) => entry.id !== comment_id))

    }
    catch (error_info) {

      console.error(error_info)

      toast.error('Falha ao excluir.')

    }
    finally {

      setDeletingCommentIds((previous_set) => {

        const next_set = new Set(previous_set)

        next_set.delete(comment_id)

        return next_set

      })

    }

  }

  const user_stars = review_summary?.user_review?.estrelas || 0

  const display_stars = hover_stars > 0 ? hover_stars : user_stars

  const own_comments_count = current_user_id ? comments_list.filter((entry) => entry.usuario_id === current_user_id).length : 0

  const can_comment = is_owner && own_comments_count < 2

  const formatDate = (iso_value: string) => {

    try {

      return new Date(iso_value).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })

    }
    catch {

      return ''

    }

  }

  return (

    <div className="flex flex-col gap-12">

      <section className="flex flex-col gap-5">

        <div className="flex items-end justify-between gap-3">

          <div>

            <p className="text-[11px] uppercase tracking-[0.28em] text-muted-foreground">Avaliações</p>

            <div className="mt-2 flex items-baseline gap-2">

              {is_loading_reviews ? (

                <>

                  <span className="block h-8 w-14 animate-pulse rounded-md bg-secondary/70" />

                  <span className="block h-3 w-28 animate-pulse rounded-md bg-secondary/60" />

                </>

              ) : (

                <>

                  <p className="font-display text-[32px] leading-none text-foreground">

                    {review_summary?.average ? review_summary.average.toFixed(1).replace('.', ',') : '—'}

                  </p>

                  <p className="text-[13px] text-muted-foreground">

                    {review_summary?.count ? `${review_summary.count} ${review_summary.count === 1 ? 'avaliação' : 'avaliações'}` : 'Sem avaliações ainda'}

                  </p>

                </>

              )}

            </div>

          </div>

        </div>

        <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card/60 p-5">

          {is_loading_reviews ? (

            <>

              <span className="block h-3 w-48 animate-pulse rounded-md bg-secondary/60" />

              <div className="flex items-center gap-1.5">

                {[1, 2, 3, 4, 5].map((skeleton_idx) => (

                  <span key={skeleton_idx} className="block h-7 w-7 animate-pulse rounded-full bg-secondary/50" />

                ))}

              </div>

            </>

          ) : (

            <>

          <p className="text-[12px] text-muted-foreground">

            {is_owner ? (review_summary?.user_review ? (review_summary.user_review.edited ? 'Sua avaliação (já editada — sem mais alterações)' : 'Sua avaliação · você ainda pode editar uma vez') : 'Avalie esta obra') : 'Compre o livro para poder avaliar'}

          </p>

          <div className="flex items-center gap-1.5">

            {[1, 2, 3, 4, 5].map((star_value) => {

              const is_filled = star_value <= display_stars

              const is_disabled = !is_owner || is_saving_review || (review_summary?.user_review?.edited ?? false)

              return (

                <button

                  key={star_value}

                  type='button'

                  disabled={is_disabled}

                  onMouseEnter={() => !is_disabled && setHoverStars(star_value)}

                  onMouseLeave={() => setHoverStars(0)}

                  onClick={() => handleStarClick(star_value)}

                  className="rounded-full p-1 transition-transform enabled:cursor-pointer enabled:hover:scale-110 disabled:cursor-not-allowed"

                  aria-label={`${star_value} estrela${star_value > 1 ? 's' : ''}`}

                >

                  <Star

                    className={['h-6 w-6 transition-colors', is_filled ? 'fill-primary text-primary' : 'text-muted-foreground/40'].join(' ')}

                    strokeWidth={1.5}

                  />

                </button>

              )

            })}

            {is_saving_review ? <Loader2 className="ml-2 h-4 w-4 animate-spin text-muted-foreground" /> : null}

          </div>

            </>

          )}

        </div>

      </section>

      <section className="flex flex-col gap-5">

        <div>

          <p className="text-[11px] uppercase tracking-[0.28em] text-muted-foreground">Comentários</p>

          {is_loading_comments ? (

            <span className="mt-2 block h-6 w-40 animate-pulse rounded-md bg-secondary/60" />

          ) : (

            <h3 className="mt-2 font-display text-[22px] leading-[1.2] text-foreground">

              <MessageCircle className="mr-2 inline-block h-4 w-4 text-primary" />

              {comments_list.length} {comments_list.length === 1 ? 'comentário' : 'comentários'}

            </h3>

          )}

        </div>

        {is_owner ? (

          <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card/60 p-5">

            <textarea

              value={comment_draft}

              onChange={(event_data) => setCommentDraft(event_data.target.value.slice(0, 1000))}

              placeholder={can_comment ? 'Compartilhe o que achou da leitura...' : 'Você atingiu o limite de 2 comentários neste livro.'}

              disabled={!can_comment || is_posting_comment}

              rows={3}

              className="w-full resize-none rounded-md border border-border/70 bg-background/40 px-3 py-2 text-[14px] text-foreground outline-none placeholder:text-muted-foreground/70 focus:border-primary/40 disabled:cursor-not-allowed disabled:opacity-60"

            />

            <div className="flex items-center justify-between">

              <p className="text-[11px] text-muted-foreground">{comment_draft.length} / 1000 · você usou {own_comments_count} de 2</p>

              <button

                type='button'

                onClick={handlePostComment}

                disabled={!can_comment || is_posting_comment || !comment_draft.trim()}

                className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-1.5 text-[12px] font-medium text-background transition-opacity hover:opacity-90 enabled:cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"

              >

                {is_posting_comment ? (<><Loader2 className="h-3.5 w-3.5 animate-spin" /> Enviando...</>) : 'Publicar'}

              </button>

            </div>

          </div>

        ) : (

          <p className="rounded-2xl border border-dashed border-border bg-card/40 px-5 py-4 text-[12px] text-muted-foreground">

            Apenas leitores que compraram o livro podem comentar.

          </p>

        )}

        {is_loading_comments ? (

          <ul className="flex flex-col gap-3">

            {[1, 2].map((skeleton_idx) => (

              <li key={skeleton_idx} className="rounded-2xl border border-border/70 bg-card/40 p-4">

                <div className="flex items-center gap-3">

                  <span className="block h-8 w-8 animate-pulse rounded-full bg-secondary/70" />

                  <div className="flex flex-col gap-1.5">

                    <span className="block h-3 w-28 animate-pulse rounded-md bg-secondary/60" />

                    <span className="block h-2.5 w-20 animate-pulse rounded-md bg-secondary/50" />

                  </div>

                </div>

                <span className="mt-3 block h-3 w-full animate-pulse rounded-md bg-secondary/50" />

                <span className="mt-2 block h-3 w-3/4 animate-pulse rounded-md bg-secondary/50" />

              </li>

            ))}

          </ul>

        ) : comments_list.length === 0 ? (

          <p className="text-[13px] text-muted-foreground">Seja o primeiro a comentar.</p>

        ) : (

          <ul className="flex flex-col gap-3">

            {comments_list.map((entry) => {

              const is_own = entry.usuario_id === current_user_id

              const is_deleting_this = deleting_comment_ids.has(entry.id)

              return (

                <li

                  key={entry.id}

                  className={['rounded-2xl border border-border/70 bg-card/40 p-4 transition-opacity', is_deleting_this ? 'pointer-events-none opacity-50' : ''].join(' ')}

                >

                  <div className="flex items-center justify-between gap-2">

                    <div className="flex items-center gap-3">

                      <div className="grid h-8 w-8 place-items-center overflow-hidden rounded-full bg-secondary/70 text-[12px] font-medium text-foreground/70">

                        {entry.usuario.avatar ? (

                          <img src={entry.usuario.avatar} alt={entry.usuario.nome} className="h-full w-full object-cover" />

                        ) : (

                          entry.usuario.nome?.charAt(0)?.toUpperCase() || '?'

                        )}

                      </div>

                      <div className="flex flex-col">

                        <p className="text-[13px] font-medium text-foreground">{entry.usuario.nome}</p>

                        <p className="text-[11px] text-muted-foreground">{formatDate(entry.createdAt)}</p>

                      </div>

                    </div>

                    {is_own ? (

                      <button

                        type='button'

                        onClick={() => handleDeleteComment(entry.id)}

                        disabled={is_deleting_this}

                        className="text-muted-foreground transition-colors hover:text-red-500 enabled:cursor-pointer disabled:cursor-not-allowed"

                        aria-label='Excluir comentário'

                      >

                        <Trash2 className="h-4 w-4" />

                      </button>

                    ) : null}

                  </div>

                  <p className="mt-3 whitespace-pre-wrap text-[14px] leading-[1.55] text-foreground/85">

                    {entry.body}

                  </p>

                </li>

              )

            })}

          </ul>

        )}

      </section>

    </div>

  )

}

export default BookSocialBlock
