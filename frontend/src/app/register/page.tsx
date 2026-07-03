'use client'

import React, { useState } from 'react'

import Link from 'next/link'

import { useRouter } from 'next/navigation'

import { Eye, EyeOff, Loader2 } from 'lucide-react'

import { useAuth } from '../../contexts/auth_context'

const Register: React.FC = () => {

  const [name_value, setNameValue] = useState<string>('')

  const [email_value, setEmailValue] = useState<string>('')

  const [password_value, setPasswordValue] = useState<string>('')

  const [show_password, setShowPassword] = useState<boolean>(false)

  const [is_loading, setIsLoading] = useState<boolean>(false)

  const { register } = useAuth()

  const router = useRouter()

  const togglePassword = () => {

    setShowPassword(!show_password)

  }

  const handleSubmit = async (event_data: React.FormEvent) => {

    event_data.preventDefault()

    setIsLoading(true)

    const success_value = await register(name_value, email_value, password_value)

    setIsLoading(false)

    if (success_value) {

      router.push('/shelf')

    }

  }

  return (

    <div className="flex min-h-screen items-center justify-center px-4 py-20">

      <div className="grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-3xl border border-border bg-card/70 shadow-[0_30px_80px_-50px_oklch(0.30_0.030_60_/_0.55)] backdrop-blur md:grid-cols-2">

        <div className="animate-fade-rise order-2 flex flex-col justify-center gap-8 p-8 sm:p-12 md:order-1">

          <div>

            <p className="text-[11px] uppercase tracking-[0.32em] text-muted-foreground">

              Criar conta

            </p>

            <h1 className="mt-3 font-display text-[34px] leading-[1.05] text-foreground">

              Comece a montar <span className="font-display-italic text-primary">sua estante</span>

            </h1>

            <p className="mt-2 text-[14px] text-muted-foreground">

              Leva menos de um minuto. Não pedimos cartão.

            </p>

          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">

            <div className="flex flex-col gap-1.5">

              <label className="text-[12px] uppercase tracking-[0.18em] text-muted-foreground">

                Nome

              </label>

              <input

                type='text'

                required

                value={name_value}

                onChange={(event_data) => setNameValue(event_data.target.value)}

                className="w-full rounded-2xl border border-transparent bg-secondary/50 px-4 py-3 text-[14px] text-foreground placeholder:text-muted-foreground/80 outline-none transition-[border-color,background-color,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] focus:border-primary/60 focus:bg-card focus:shadow-[0_0_0_4px_oklch(0.825_0.072_88_/_0.35)]"

                placeholder='Seu nome'

                autoComplete='off'

              />

            </div>

            <div className="flex flex-col gap-1.5">

              <label className="text-[12px] uppercase tracking-[0.18em] text-muted-foreground">

                E-mail

              </label>

              <input

                type='email'

                required

                value={email_value}

                onChange={(event_data) => setEmailValue(event_data.target.value)}

                className="w-full rounded-2xl border border-transparent bg-secondary/50 px-4 py-3 text-[14px] text-foreground placeholder:text-muted-foreground/80 outline-none transition-[border-color,background-color,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] focus:border-primary/60 focus:bg-card focus:shadow-[0_0_0_4px_oklch(0.825_0.072_88_/_0.35)]"

                placeholder='seu@email.com'

                autoComplete='email'

              />

            </div>

            <div className="flex flex-col gap-1.5">

              <label className="text-[12px] uppercase tracking-[0.18em] text-muted-foreground">

                Senha

              </label>

              <div className="relative">

                <input

                  type={show_password ? 'text' : 'password'}

                  required

                  value={password_value}

                  onChange={(event_data) => setPasswordValue(event_data.target.value)}

                  className="w-full rounded-2xl border border-transparent bg-secondary/50 px-4 py-3 pr-12 text-[14px] text-foreground placeholder:text-muted-foreground/80 outline-none transition-[border-color,background-color,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] focus:border-primary/60 focus:bg-card focus:shadow-[0_0_0_4px_oklch(0.825_0.072_88_/_0.35)]"

                  placeholder='••••••••'

                  autoComplete='new-password'

                />

                <button

                  type='button'

                  onClick={togglePassword}

                  aria-label={show_password ? 'Ocultar senha' : 'Mostrar senha'}

                  className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"

                >

                  {show_password ? <EyeOff size={18} /> : <Eye size={18} />}

                </button>

              </div>

            </div>

            <button

              type='submit'

              disabled={is_loading}

              className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground text-[14px] font-medium text-background transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] hover:opacity-90 disabled:opacity-60"

            >

              {is_loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Criar conta'}

            </button>

          </form>

          <p className="text-center text-[13px] text-muted-foreground">

            Já tem conta?{' '}

            <Link href='/login' className="font-medium text-primary hover:underline">

              Entrar

            </Link>

          </p>

        </div>

        <aside className="relative order-1 hidden flex-col justify-between bg-secondary/60 p-10 md:order-2 md:flex">

          <p className="text-[11px] uppercase tracking-[0.32em] text-muted-foreground">

            Por que entrar

          </p>

          <div className="flex flex-col gap-4">

            <h2 className="font-display text-[42px] leading-[1.05] text-foreground">

              Uma estante que <span className="font-display-italic text-primary">cabe na bolsa.</span>

            </h2>

            <p className="max-w-[34ch] text-[14px] leading-[1.65] text-foreground/75">

              Compre uma vez, leia em qualquer dispositivo. Sem DRM esquisito,

              sem app fechado, sem propaganda no meio do capítulo.

            </p>

          </div>

          <ul className="flex flex-col gap-2 text-[13px] text-foreground/75">

            <li>· Curadoria pequena e atenta</li>

            <li>· Autores independentes revisados</li>

            <li>· Leitura offline em PDF</li>

          </ul>

        </aside>

      </div>

    </div>

  )

}

export default Register
