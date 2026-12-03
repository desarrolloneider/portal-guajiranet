'use client'

import { Analytics } from '@vercel/analytics/next'
import { usePathname } from 'next/navigation'

/** Páginas que no cargan analítica: la política de privacidad de G-SIM no hace peticiones de seguimiento. */
const SIN_ANALITICA = ['/g-sim']

/** Vercel Analytics en todo el sitio, salvo en las rutas de SIN_ANALITICA. */
export function Analitica() {
  const ruta = usePathname() ?? ''
  if (SIN_ANALITICA.some((r) => ruta === r || ruta.startsWith(`${r}/`))) return null
  return <Analytics />
}
