import type { Metadata } from 'next'
import { ArrowLeft } from 'lucide-react'
import { FormClave } from '@/components/autogestion'
import { url } from '@/lib/base-path'
import { LOGO, LOGO_ALTO, LOGO_ANCHO } from '@/lib/logo'

export const metadata: Metadata = {
  title: 'Cambio de clave WiFi',
  description: 'Cambia la contraseña de tu red WiFi Guajiranet desde aquí, sin llamar.',
}

export default function CambioClave() {
  return (
    <main className="pagina-clave">
      <div className="pagina-clave-barra">
        <a href={url('/')} aria-label="Guajiranet, ir al inicio">
          <img src={url(LOGO)} alt="Guajiranet" width={LOGO_ANCHO} height={LOGO_ALTO} />
        </a>
        <a className="pagina-clave-volver" href={url('/')}>
          <ArrowLeft size={18} aria-hidden="true" /> Volver al inicio
        </a>
      </div>

      <section className="modal pagina-clave-caja" aria-labelledby="pagina-clave-titulo">
        <header className="modal-cabecera">
          <div>
            <h1 id="pagina-clave-titulo">Cambio de clave WiFi</h1>
            <p>Cambia la contraseña de tu red desde aquí</p>
          </div>
        </header>
        <div className="modal-cuerpo">
          <FormClave />
        </div>
      </section>
    </main>
  )
}
