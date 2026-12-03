'use client'

import { useEffect, useState, type CSSProperties } from 'react'

// Nieve de Navidad fija a la pantalla: cae todo el tiempo, también mientras se baja por la página.
// Se anima solo con CSS (transform y opacity, ver .nieve en app/escena.css): el navegador la mueve en la tarjeta
// gráfica, aparte de JavaScript, así que no se traba aunque la página esté ocupada al hacer scroll.
// Cada copo se desvanece al bajar, hacia la mitad de la pantalla, sin cortes.
// Para quitarla después de la temporada, borra <Nieve /> en app/page.tsx.

/** Copos según el ancho de la pantalla: menos en celular para cuidar la batería. */
const COPOS_POR_100PX = 6
const MIN_COPOS = 32
const MAX_COPOS = 95
/** Parte de los copos que son cristal de nieve; el resto son puntos suaves. */
const PARTE_CRISTALES = 0.2

type Copo = {
  id: number
  cristal: boolean
  izquierda: number // % del ancho
  tamano: number // px
  alfa: number
  caida: number // s que tarda en bajar
  retraso: number // s (negativo: arranca ya a mitad de camino)
  vaiven: 1 | 2 | 3 // amplitud del balanceo
  periodo: number // s de cada ida del balanceo
  retrasoVaiven: number // s
  giro: number // s por vuelta (cristales); negativo gira al otro lado
}

const azar = (min: number, max: number) => min + Math.random() * (max - min)

function crearCopos(cuantos: number): Copo[] {
  return Array.from({ length: cuantos }, (_, id) => {
    const cristal = Math.random() < PARTE_CRISTALES
    const grande = !cristal && Math.random() < 0.3
    // Los copos más grandes caen más rápido: da sensación de profundidad.
    const caida = cristal ? azar(11, 17) : grande ? azar(7, 10) : azar(10, 16)
    const periodo = azar(2.6, 6)
    return {
      id,
      cristal,
      izquierda: azar(-2, 100),
      tamano: cristal ? azar(16, 30) : grande ? azar(8, 11) : azar(4, 8),
      alfa: cristal ? azar(0.75, 0.95) : azar(0.55, 0.95),
      caida,
      retraso: -azar(0, caida),
      vaiven: (1 + Math.floor(Math.random() * 3)) as 1 | 2 | 3,
      periodo,
      retrasoVaiven: -azar(0, periodo * 2),
      giro: azar(12, 28) * (Math.random() < 0.5 ? -1 : 1),
    }
  })
}

export function Nieve() {
  // Los copos se crean al cargar en el navegador (son al azar: si salieran del servidor no coincidirían).
  const [copos, setCopos] = useState<Copo[]>([])

  useEffect(() => {
    const cuantos = Math.round(Math.min(MAX_COPOS, Math.max(MIN_COPOS, (window.innerWidth / 100) * COPOS_POR_100PX)))
    setCopos(crearCopos(cuantos))
  }, [])

  return (
    <div className="nieve" aria-hidden="true">
      {copos.map((c) => (
        // Un solo elemento por copo cae y se balancea (dos animaciones sobre propiedades distintas); el cristal
        // lleva además uno adentro que gira. Menos elementos animados = menos trabajo para el navegador.
        <span
          key={c.id}
          className={`copo copo-vaiven-${c.vaiven}${c.cristal ? '' : ' copo-punto'}`}
          style={
            {
              left: `${c.izquierda}%`,
              width: c.tamano,
              height: c.tamano,
              '--alfa': c.alfa,
              animationDuration: `${c.caida}s, ${c.periodo}s`,
              animationDelay: `${c.retraso}s, ${c.retrasoVaiven}s`,
            } as CSSProperties
          }
        >
          {c.cristal && (
            <span
              className="copo-cristal"
              style={{ animationDuration: `${Math.abs(c.giro)}s`, animationDirection: c.giro < 0 ? 'reverse' : 'normal' }}
            />
          )}
        </span>
      ))}
    </div>
  )
}
