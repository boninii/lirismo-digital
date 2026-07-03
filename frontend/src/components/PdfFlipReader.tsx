'use client'

import dynamic from 'next/dynamic'

const PdfFlipReader = dynamic(() => import('./PdfFlipReaderInner'), {

  ssr: false,

  loading: () => (

    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[oklch(0.18_0.02_70)]">

      <p className="text-sm text-white/60">Carregando leitor...</p>

    </div>

  )

})

export default PdfFlipReader
