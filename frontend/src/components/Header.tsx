'use client'

import React, { useEffect, useState } from 'react'

import Link from 'next/link'

import { Library, User, LogOut, Moon, Sun, Menu, X, ShoppingBag } from 'lucide-react'

import { useAuth } from '../contexts/auth_context'

import { useTheme } from '../contexts/theme_context'

function getFirstName(full_name: string | undefined): string {

  if (!full_name) {

    return ''

  }

  const trimmed_value = full_name.trim()

  if (trimmed_value.length === 0) {

    return ''

  }

  return trimmed_value.split(/\s+/)[0]

}

const Header: React.FC = () => {

  const { is_authenticated, user, logout } = useAuth() as any

  const { is_dark, toggleTheme } = useTheme() as any

  const [is_scrolled, setIsScrolled] = useState<boolean>(false)

  const [is_mobile_open, setIsMobileOpen] = useState<boolean>(false)

  useEffect(() => {

    const handleScroll = () => {

      setIsScrolled(window.scrollY > 12)

    }

    handleScroll()

    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)

  }, [])

  const first_name = getFirstName(user?.nome)

  return (

    <header className="pointer-events-none sticky top-0 z-50 w-full">

      <div className="lirismo-container flex items-center justify-center pt-4 sm:pt-5">

        <nav

          className={[

            'pointer-events-auto flex w-full items-center justify-between gap-3 rounded-full border border-border/60 px-2 py-2 backdrop-blur',

            'bg-card/65 supports-[backdrop-filter]:bg-card/45',

            'transition-[box-shadow,background-color,border-color] duration-[var(--duration-base)] ease-[var(--ease-out-quart)]',

            is_scrolled

              ? 'shadow-[0_8px_24px_-18px_oklch(0.30_0.030_60_/_0.32)]'

              : 'shadow-[0_2px_10px_-8px_oklch(0.30_0.030_60_/_0.18)]'

          ].join(' ')}

        >

          <Link

            href='/'

            className="rounded-full px-4 py-1.5 transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] hover:bg-secondary/60"

          >

            <span className="text-[16px] font-medium leading-none text-foreground">

              Lirismo

            </span>

            <span className="ml-[4px] text-[16px] font-medium leading-none text-primary">

              Digital

            </span>

          </Link>

          <div className="hidden items-center gap-1 md:flex">

            <Link

              href='/'

              className="rounded-full px-3.5 py-1.5 text-[13px] text-foreground/80 transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] hover:bg-secondary/60 hover:text-foreground"

            >

              Vitrine

            </Link>

            <Link

              href='/livros'

              className="rounded-full px-3.5 py-1.5 text-[13px] text-foreground/80 transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] hover:bg-secondary/60 hover:text-foreground"

            >

              Catálogo

            </Link>

            {is_authenticated && (

              <Link

                href='/shelf'

                className="rounded-full px-3.5 py-1.5 text-[13px] text-foreground/80 transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] hover:bg-secondary/60 hover:text-foreground"

              >

                Estante

              </Link>

            )}

            {is_authenticated && (user?.role === 'AUTHOR' || user?.role === 'ADMIN') && (

              <Link

                href='/vendas'

                className="rounded-full px-3.5 py-1.5 text-[13px] text-foreground/80 transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] hover:bg-secondary/60 hover:text-foreground"

              >

                Vendas

              </Link>

            )}

          </div>

          <div className="flex items-center gap-1.5">

            <button

              type='button'

              onClick={toggleTheme}

              aria-label='Alternar tema'

              className="grid h-9 w-9 place-items-center rounded-full text-foreground/70 transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] hover:bg-secondary/60 hover:text-foreground"

            >

              {is_dark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}

            </button>

            {is_authenticated ? (

              <>

                <Link

                  href='/compras'

                  aria-label='Minhas compras'

                  className="hidden h-9 w-9 place-items-center rounded-full text-foreground/70 transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] hover:bg-secondary/60 hover:text-foreground sm:grid"

                >

                  <ShoppingBag className="h-[18px] w-[18px]" />

                </Link>

                <Link

                  href='/profile'

                  className="hidden items-center gap-2 rounded-full bg-foreground/[0.05] px-3.5 py-1.5 text-[13px] text-foreground transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] hover:bg-foreground/[0.09] sm:flex"

                >

                  <span className="grid h-6 w-6 place-items-center overflow-hidden rounded-full bg-primary/15 font-wordmark text-[13px] text-primary">

                    {user?.avatar ? (

                      <img src={user.avatar} alt={first_name || 'avatar'} className="h-full w-full object-cover" />

                    ) : first_name ? (

                      first_name.charAt(0).toUpperCase()

                    ) : (

                      <User className="h-3.5 w-3.5" />

                    )}

                  </span>

                  <span className="font-medium">

                    {first_name || 'Minha conta'}

                  </span>

                </Link>

                <button

                  type='button'

                  onClick={logout}

                  aria-label='Sair'

                  className="hidden h-9 w-9 place-items-center rounded-full text-foreground/60 transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] hover:bg-destructive/10 hover:text-destructive sm:grid"

                >

                  <LogOut className="h-[16px] w-[16px]" />

                </button>

              </>

            ) : (

              <Link

                href='/login'

                className="hidden rounded-full bg-foreground px-4 py-1.5 text-[13px] font-medium text-background transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] hover:opacity-90 sm:inline-flex"

              >

                Entrar

              </Link>

            )}

            <button

              type='button'

              aria-label='Abrir menu'

              onClick={() => setIsMobileOpen((previous_value) => !previous_value)}

              className="grid h-9 w-9 place-items-center rounded-full text-foreground/70 transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] hover:bg-secondary/60 hover:text-foreground md:hidden"

            >

              {is_mobile_open ? <X className="h-[18px] w-[18px]" /> : <Menu className="h-[18px] w-[18px]" />}

            </button>

          </div>

        </nav>

      </div>

      {is_mobile_open && (

        <div className="lirismo-container pointer-events-auto mt-2 md:hidden">

          <div className="rounded-3xl border border-border bg-card/95 p-4 shadow-[0_8px_24px_-18px_oklch(0.30_0.030_60_/_0.35)] backdrop-blur">

            <div className="flex flex-col gap-1">

              <Link

                href='/'

                onClick={() => setIsMobileOpen(false)}

                className="rounded-2xl px-3 py-2 text-sm text-foreground/85 transition-colors hover:bg-secondary"

              >

                Vitrine

              </Link>

              <Link

                href='/livros'

                onClick={() => setIsMobileOpen(false)}

                className="rounded-2xl px-3 py-2 text-sm text-foreground/85 transition-colors hover:bg-secondary"

              >

                Catálogo

              </Link>

              {is_authenticated ? (

                <>

                  <Link

                    href='/shelf'

                    onClick={() => setIsMobileOpen(false)}

                    className="flex items-center gap-2 rounded-2xl px-3 py-2 text-sm text-foreground/85 transition-colors hover:bg-secondary"

                  >

                    <Library className="h-4 w-4" /> Estante

                  </Link>

                  <Link

                    href='/compras'

                    onClick={() => setIsMobileOpen(false)}

                    className="flex items-center gap-2 rounded-2xl px-3 py-2 text-sm text-foreground/85 transition-colors hover:bg-secondary"

                  >

                    <ShoppingBag className="h-4 w-4" /> Compras

                  </Link>

                  {(user?.role === 'AUTHOR' || user?.role === 'ADMIN') && (

                    <Link

                      href='/vendas'

                      onClick={() => setIsMobileOpen(false)}

                      className="flex items-center gap-2 rounded-2xl px-3 py-2 text-sm text-foreground/85 transition-colors hover:bg-secondary"

                    >

                      Vendas

                    </Link>

                  )}

                  <Link

                    href='/profile'

                    onClick={() => setIsMobileOpen(false)}

                    className="flex items-center gap-2 rounded-2xl px-3 py-2 text-sm text-foreground/85 transition-colors hover:bg-secondary"

                  >

                    <User className="h-4 w-4" /> {first_name || 'Minha conta'}

                  </Link>

                  <button

                    type='button'

                    onClick={() => { setIsMobileOpen(false); logout() }}

                    className="flex items-center gap-2 rounded-2xl px-3 py-2 text-left text-sm text-destructive transition-colors hover:bg-destructive/10"

                  >

                    <LogOut className="h-4 w-4" /> Sair

                  </button>

                </>

              ) : (

                <Link

                  href='/login'

                  onClick={() => setIsMobileOpen(false)}

                  className="rounded-2xl bg-foreground px-3 py-2 text-center text-sm font-medium text-background"

                >

                  Entrar

                </Link>

              )}

            </div>

          </div>

        </div>

      )}

    </header>

  )

}

export default Header
