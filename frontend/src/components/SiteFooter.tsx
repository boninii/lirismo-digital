'use client'

import React from 'react'

import { usePathname } from 'next/navigation'

const HIDDEN_ROUTES = ['/login', '/register']

const SiteFooter: React.FC = () => {

  const current_path = usePathname()

  if (HIDDEN_ROUTES.includes(current_path)) {

    return null

  }

  return (

    <footer className="border-t border-border/60 py-10">

      <div className="lirismo-container flex flex-col items-start justify-between gap-3 text-[12px] text-muted-foreground sm:flex-row sm:items-center">

        <p>© {new Date().getFullYear()} Lirismo Digital. Curadoria e leitura.</p>

        <p className="font-display-italic">um lugar quieto na internet</p>

      </div>

    </footer>

  )

}

export default SiteFooter
