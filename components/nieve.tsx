'use client'

import { useEffect, useRef } from 'react'

// Nieve de Navidad que cae sobre la parte de arriba de la página (franja, menú e inicio).
// Se desvanece hacia la mitad de la pantalla con un degradado (ver .nieve en app/escena.css).
// Para quitarla después de la temporada, borra <Nieve /> en app/page.tsx.

/** Hasta dónde baja un copo (fracción del alto del lienzo); ahí ya es invisible por el degradado, y vuelve a salir arriba. */
const FONDO = 0.66
/** Un copo por cada tantos píxeles cuadrados de la zona visible, con un mínimo y un máximo. */
const AREA_POR_COPO = 6000
const MIN_COPOS = 40
const MAX_COPOS = 180
/** Parte de los copos que se dibujan como cristal de nieve; el resto son puntos suaves. */
const PARTE_CRISTALES = 0.2

type Copo = {
  x: number
  y: number
  r: number // radio en px
  vy: number // px por segundo
  fase: number
  vaiven: number // amplitud del balanceo en px
  frecuencia: number
  giro: number
  vgiro: number
  alfa: number
  cristal: boolean
}

const azar = (min: number, max: number) => min + Math.random() * (max - min)

/** Punto blanco con el borde difuminado, ya dibujado para copiarlo rápido en cada cuadro. */
function spritePunto(escala: number) {
  const t = 32 * escala
  const c = document.createElement('canvas')
  c.width = c.height = t
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(t / 2, t / 2, 0, t / 2, t / 2, t / 2)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.45, 'rgba(255,255,255,.9)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, t, t)
  return c
}

/** Cristal de nieve de seis brazos con ramitas. */
function spriteCristal(escala: number) {
  const t = 64 * escala
  const c = document.createElement('canvas')
  c.width = c.height = t
  const g = c.getContext('2d')!
  const m = t / 2
  const largo = m * 0.86
  g.translate(m, m)
  g.strokeStyle = '#ffffff'
  g.lineCap = 'round'
  g.lineWidth = 3.2 * escala
  g.shadowColor = 'rgba(255,255,255,.65)'
  g.shadowBlur = 4 * escala
  for (let i = 0; i < 6; i++) {
    g.save()
    g.rotate((i * Math.PI) / 3)
    g.beginPath()
    g.moveTo(0, 0)
    g.lineTo(0, -largo)
    for (const [pos, rama] of [[0.42, 0.26], [0.68, 0.2]]) {
      g.moveTo(0, -largo * pos)
      g.lineTo(-largo * rama, -largo * (pos + rama * 0.9))
      g.moveTo(0, -largo * pos)
      g.lineTo(largo * rama, -largo * (pos + rama * 0.9))
    }
    g.stroke()
    g.restore()
  }
  return c
}

function nuevoCopo(ancho: number, alto: number, enCualquierAltura: boolean): Copo {
  const cristal = Math.random() < PARTE_CRISTALES
  // Copos más grandes caen más rápido: da sensación de profundidad.
  const r = cristal ? azar(8, 16) : Math.random() < 0.3 ? azar(3, 4.4) : azar(1.6, 3)
  return {
    x: azar(0, ancho),
    y: enCualquierAltura ? azar(-20, alto * FONDO) : azar(-40, -r * 2),
    r,
    vy: cristal ? azar(30, 48) : 20 + r * azar(9, 14),
    fase: azar(0, Math.PI * 2),
    vaiven: azar(6, cristal ? 22 : 16),
    frecuencia: azar(0.4, 1.1),
    giro: azar(0, Math.PI * 2),
    vgiro: azar(-0.6, 0.6),
    alfa: cristal ? azar(0.75, 0.95) : azar(0.55, 0.95),
    cristal,
  }
}

export function Nieve() {
  const lienzo = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = lienzo.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const quieta = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const punto = spritePunto(dpr)
    const cristal = spriteCristal(dpr)
    let ancho = 0
    let alto = 0
    let copos: Copo[] = []
    let raf = 0
    let ultimo = 0
    let visible = true

    const medir = () => {
      const nuevoAncho = canvas.clientWidth
      const nuevoAlto = canvas.clientHeight
      if (nuevoAncho === ancho && nuevoAlto === alto) return
      // Si cambia el tamaño (girar el celular, la barra del navegador), los copos se reparten en la medida nueva.
      const kx = ancho ? nuevoAncho / ancho : 1
      const ky = alto ? nuevoAlto / alto : 1
      ancho = nuevoAncho
      alto = nuevoAlto
      canvas.width = Math.round(ancho * dpr)
      canvas.height = Math.round(alto * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const cuantos = Math.round(Math.min(MAX_COPOS, Math.max(MIN_COPOS, (ancho * alto * FONDO) / AREA_POR_COPO)))
      copos = copos.slice(0, cuantos).map((c) => ({ ...c, x: c.x * kx, y: c.y * ky }))
      while (copos.length < cuantos) copos.push(nuevoCopo(ancho, alto, true))
    }

    const dibujar = (t: number) => {
      ctx.clearRect(0, 0, ancho, alto)
      for (const c of copos) {
        const x = c.x + Math.sin(t * c.frecuencia + c.fase) * c.vaiven
        ctx.globalAlpha = c.alfa
        if (c.cristal) {
          // Gira el cristal sobre su centro con una sola transformación (más liviano que save/restore).
          const cos = Math.cos(c.giro) * dpr
          const sin = Math.sin(c.giro) * dpr
          ctx.setTransform(cos, sin, -sin, cos, x * dpr, c.y * dpr)
          ctx.drawImage(cristal, -c.r, -c.r, c.r * 2, c.r * 2)
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        } else {
          const d = c.r * 2.6
          ctx.drawImage(punto, x - d / 2, c.y - d / 2, d, d)
        }
      }
      ctx.globalAlpha = 1
    }

    const cuadro = (ahora: number) => {
      // Tiempo real entre cuadros (con tope): la nieve cae igual en pantallas de 60 o 120 Hz y no salta al volver a la pestaña.
      const dt = Math.min((ahora - (ultimo || ahora)) / 1000, 0.05)
      ultimo = ahora
      const limite = alto * FONDO
      for (let i = 0; i < copos.length; i++) {
        const c = copos[i]
        c.y += c.vy * dt
        c.x += 6 * dt // brisa suave hacia la derecha
        c.giro += c.vgiro * dt
        if (c.y - c.r > limite) copos[i] = nuevoCopo(ancho, alto, false)
        else if (c.x > ancho + 30) c.x = -30
      }
      dibujar(ahora / 1000)
      raf = requestAnimationFrame(cuadro)
    }

    const arrancar = () => {
      if (raf || quieta || !visible || document.hidden) return
      ultimo = 0
      raf = requestAnimationFrame(cuadro)
    }
    const parar = () => {
      cancelAnimationFrame(raf)
      raf = 0
    }

    medir()
    if (quieta) dibujar(0) // Con "reducir movimiento" se ve la nieve, pero quieta.
    else arrancar()

    // No se anima cuando el inicio ya no está en pantalla ni con la pestaña oculta: ahorra batería.
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) arrancar()
      else parar()
    })
    io.observe(canvas)
    const alCambiarPestana = () => (document.hidden ? parar() : arrancar())
    const alRedimensionar = () => {
      medir()
      if (quieta) dibujar(0)
    }
    document.addEventListener('visibilitychange', alCambiarPestana)
    window.addEventListener('resize', alRedimensionar)

    return () => {
      parar()
      io.disconnect()
      document.removeEventListener('visibilitychange', alCambiarPestana)
      window.removeEventListener('resize', alRedimensionar)
    }
  }, [])

  return <canvas ref={lienzo} className="nieve" aria-hidden="true" />
}
