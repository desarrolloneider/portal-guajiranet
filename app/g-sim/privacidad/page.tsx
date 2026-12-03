import type { Metadata } from 'next'
import { LOGO_SVG } from './logo'
import './privacidad.css'

// Política de privacidad de la app G-SIM. Es la URL pública que pide Google Play Console.
// Solo se llega por la URL: no se enlaza desde el menú, el pie ni otras páginas, y no va en el sitemap.
// No carga analítica (ver components/analitica.tsx) ni pide nada a otros dominios.
// El HTML independiente para el servidor del WordPress se genera desde esta página:
//   node scripts/generar-gsim-privacidad.mjs http://localhost:3000
// (con la web corriendo). Si cambias el texto o el diseño, vuelve a generarlo.

/** URL de la Política Especial de Tratamiento de Datos Personales de Guajiranet. Vacía: el párrafo que la menciona no se muestra. */
const POLITICA_GENERAL_URL = ''

const TITULO = 'Política de privacidad de G-SIM'
const DESCRIPCION = 'Qué datos recoge la app G-SIM, para qué se usan, con quién se comparten y cómo ejercer tus derechos o eliminar tu cuenta.'

export const metadata: Metadata = {
  title: { absolute: `${TITULO} | Guajiranet` },
  description: DESCRIPCION,
  robots: { index: false, follow: false },
  openGraph: { title: `${TITULO} | Guajiranet`, description: DESCRIPCION },
}

const SECCIONES = [
  { id: 'quien-publica', titulo: '1. Quién publica G-SIM y a quién aplica esta política' },
  { id: 'responsables', titulo: '2. Quién responde por tus datos' },
  { id: 'datos', titulo: '3. Datos que recoge la aplicación' },
  { id: 'finalidades', titulo: '4. Para qué se usan tus datos' },
  { id: 'terceros', titulo: '5. Con quién se comparten' },
  { id: 'permisos', titulo: '6. Permisos del teléfono y datos guardados en él' },
  { id: 'seguridad', titulo: '7. Seguridad y tiempo de conservación' },
  { id: 'derechos', titulo: '8. Tus derechos y cómo eliminar tu cuenta' },
  { id: 'contacto', titulo: '9. Menores de edad, cambios y contacto' },
] as const

const titulo = (id: (typeof SECCIONES)[number]['id']) => SECCIONES.find((s) => s.id === id)!.titulo

const DATOS = [
  ['Número de la SIM (ICCID)', 'Al activar, escaneando el código de la tarjeta o escribiéndolo', 'Sí'],
  ['Número de cédula, nombres, apellidos, fecha de nacimiento y fecha de expedición', 'Al activar', 'Sí'],
  ['Fotos del frente y el reverso de la cédula', 'Al activar, de forma opcional, para llenar los datos automáticamente', 'No: se leen en el teléfono y no se envían ni se guardan'],
  ['Celular y correo electrónico', 'Al activar, para enviarte el código de verificación', 'Sí'],
  ['Dirección, departamento y municipio', 'Al activar', 'Sí'],
  ['PIN de 4 números', 'Al activar, y al entrar a la aplicación', 'Sí'],
  ['Número de la línea', 'Al entrar o al agregar otra línea', 'Sí'],
  ['Tu aceptación de la política y de los términos, con su versión', 'Al activar', 'Sí'],
  ['Recargas que haces (plan, valor, fecha y estado del pago)', 'Al recargar', 'Sí'],
]

const TERCEROS = [
  ['Tu proveedor', 'Todos los datos de tu activación, tus líneas y tus recargas', 'Prestarte el servicio y atenderte'],
  ['Operador de la red móvil', 'Número de la SIM, número de la línea y datos del titular', 'Activar la línea y registrar al titular'],
  ['Proveedor de mensajes SMS y correo', 'Celular o correo, y el código', 'Enviarte los códigos de verificación'],
  ['Pasarela de pagos', 'Valor y referencia de la recarga', 'Cobrar la recarga'],
  ['Proveedor de servidores en la nube', 'Los datos guardados en la plataforma', 'Alojar la plataforma de forma segura'],
  ['Autoridades competentes', 'Lo que exija la ley', 'Cumplir una orden o requerimiento legal'],
]

const FINALIDADES = [
  'Verificar tu identidad y registrarte como titular de la línea, como lo exige la regulación de telecomunicaciones en Colombia.',
  'Activar tu SIM con el operador de la red móvil.',
  'Enviarte códigos de verificación por SMS o correo.',
  'Permitirte entrar a la aplicación con tu cédula y tu PIN, y recuperar el PIN si lo olvidas.',
  'Mostrarte tus líneas, su estado y sus planes.',
  'Procesar tus recargas y confirmar el pago.',
  'Atender tus solicitudes, consultas y reclamos.',
  'Cumplir obligaciones legales y responder a requerimientos de autoridades competentes.',
]

const DERECHOS = [
  'Conocer, actualizar y corregir tus datos.',
  'Pedir prueba de la autorización que diste.',
  'Saber cómo se han usado tus datos.',
  'Revocar la autorización o pedir que se borren tus datos, cuando no exista un deber legal o contractual de conservarlos.',
  'Acceder a tus datos de forma gratuita.',
  'Presentar quejas ante la Superintendencia de Industria y Comercio (SIC), después de haber hecho tu consulta o reclamo ante tu proveedor o ante Guajiranet.',
]

const Correo = () => <a href="mailto:pqr@guajiranet.com">pqr@guajiranet.com</a>
const Telefono = () => <a href="tel:+573205134272">320 513 4272</a>

/** Tabla de tres columnas. En celular cada fila pasa a ser una tarjeta (los roles mantienen la tabla para lectores de pantalla). */
function Tabla({ etiqueta, columnas, filas }: { etiqueta: string; columnas: [string, string, string]; filas: string[][] }) {
  return (
    <div className="gp-tabla">
      <table role="table" aria-labelledby={etiqueta}>
        <thead role="rowgroup">
          <tr role="row">
            {columnas.map((c) => (
              <th key={c} role="columnheader" scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {filas.map((fila) => (
            <tr key={fila[0]} role="row">
              {fila.map((celda, i) => (
                <td key={i} role="cell" data-etiqueta={columnas[i]}>
                  {celda}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Indice() {
  return (
    <ul>
      {SECCIONES.map((s) => (
        <li key={s.id}>
          <a href={`#${s.id}`}>{s.titulo}</a>
        </li>
      ))}
    </ul>
  )
}

export default function PrivacidadGSim() {
  return (
    <div className="gp">
      <header className="gp-cabecera">
        <div className="gp-ancho">
          <span className="gp-logo" dangerouslySetInnerHTML={{ __html: LOGO_SVG }} />
          <h1>{TITULO}</h1>
          <p className="gp-fecha">Última actualización: 3 de diciembre de 2026</p>
        </div>
      </header>

      <div className="gp-ancho gp-cuerpo">
        {/* Índice: en celular arriba y plegable; en escritorio fijo a un lado. */}
        <details className="gp-indice-movil">
          <summary>Índice</summary>
          <nav aria-label="Índice">
            <Indice />
          </nav>
        </details>
        <nav className="gp-indice" aria-label="Índice">
          <p className="gp-indice-titulo">Índice</p>
          <Indice />
        </nav>

        <main className="gp-texto">
          <section id="quien-publica" aria-labelledby="t-quien-publica">
            <h2 id="t-quien-publica">{titulo('quien-publica')}</h2>
            <p>
              G-SIM es una aplicación publicada por <strong>GUAJIRANET ISP S.A.S.</strong>, NIT 901201509-8, con domicilio en la Carrera 4 No. 4-96, barrio Centro, Albania, La Guajira, Colombia (en adelante, "Guajiranet"). Sirve para activar líneas móviles, consultarlas y recargarlas.
            </p>
            <p>
              G-SIM es una aplicación de marca blanca: la usan varios proveedores de servicios (en adelante, "tu proveedor"). Cuando entras, la aplicación reconoce a qué proveedor perteneces por el lote de tu SIM, tu línea o tu cédula, y muestra su nombre, logo y colores.
            </p>
            <p>
              Esta política explica qué datos recoge la aplicación, para qué se usan, con quién se comparten y cómo ejercer tus derechos. Se rige por la Ley 1581 de 2012, el Decreto 1377 de 2013 (compilado en el Decreto 1074 de 2015) y las demás normas colombianas de protección de datos personales.
            </p>
            {POLITICA_GENERAL_URL && (
              <p>
                Esta página explica cómo funciona la aplicación. La Política Especial de Tratamiento de Datos Personales de Guajiranet para servicios móviles y tarjetas SIM aplica de forma complementaria y está disponible en <a href={POLITICA_GENERAL_URL}>{POLITICA_GENERAL_URL}</a>.
              </p>
            )}
          </section>

          <section id="responsables" aria-labelledby="t-responsables">
            <h2 id="t-responsables">{titulo('responsables')}</h2>
            <p>
              Tu proveedor es el <strong>responsable del tratamiento</strong> de tus datos: es quien te vendió la SIM, presta el servicio y decide para qué usa tus datos. Su política de tratamiento de datos es la que aceptas al activar tu línea.
            </p>
            <p>
              Guajiranet, como operador de la plataforma y publicador de la aplicación, actúa como <strong>encargado del tratamiento</strong>: procesa tus datos por cuenta de tu proveedor y según sus instrucciones, y no los usa para fines propios.
            </p>
            <p>Cuando Guajiranet es tu proveedor directo, es también el responsable del tratamiento.</p>
          </section>

          <section id="datos" aria-labelledby="t-datos">
            <h2 id="t-datos">{titulo('datos')}</h2>
            <p>La aplicación solo recoge los datos necesarios para activar, consultar y recargar tu línea.</p>
            <Tabla etiqueta="t-datos" columnas={['Dato', 'Cuándo se pide', 'Se envía a la plataforma']} filas={DATOS} />
            <p>
              La aplicación <strong>no</strong> recoge tu ubicación, tus contactos, tus mensajes, tus fotos guardadas ni datos de tu tarjeta o cuenta bancaria. No muestra publicidad ni usa herramientas de analítica o rastreo de terceros.
            </p>
          </section>

          <section id="finalidades" aria-labelledby="t-finalidades">
            <h2 id="t-finalidades">{titulo('finalidades')}</h2>
            <ul className="gp-lista">
              {FINALIDADES.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <p>
              Tus datos no se venden. La aplicación no envía publicidad; cualquier comunicación comercial de tu proveedor requiere tu autorización aparte, y puedes pedir que se suspenda en cualquier momento.
            </p>
          </section>

          <section id="terceros" aria-labelledby="t-terceros">
            <h2 id="t-terceros">{titulo('terceros')}</h2>
            <p>Tus datos solo se comparten con quienes los necesitan para prestar el servicio:</p>
            <Tabla etiqueta="t-terceros" columnas={['Quién', 'Qué recibe', 'Para qué']} filas={TERCEROS} />
            <p>
              El pago de las recargas se hace en la página de la pasarela de pagos, fuera de la aplicación. Los datos de tu tarjeta o cuenta los recibe directamente la pasarela; ni la aplicación, ni Guajiranet, ni tu proveedor los ven.
            </p>
            <p>Si alguno de estos terceros está fuera de Colombia, la transferencia se hace con las garantías que exige la ley colombiana.</p>
          </section>

          <section id="permisos" aria-labelledby="t-permisos">
            <h2 id="t-permisos">{titulo('permisos')}</h2>
            <ul className="gp-lista">
              <li>
                <strong>Cámara:</strong> para escanear el código de tu SIM y tomar las fotos de tu cédula. Solo se usa cuando tú lo pides, y puedes escribir los datos a mano en su lugar.
              </li>
              <li>
                <strong>Internet:</strong> para comunicarse con la plataforma.
              </li>
            </ul>
            <p>La lectura del texto de la cédula se hace dentro del teléfono. Las fotos no salen de tu dispositivo y no se guardan.</p>
            <p>
              En el almacenamiento seguro del teléfono se guardan tu sesión y los datos del titular, para que no tengas que escribirlos otra vez. Se borran al cerrar sesión, al eliminar tu cuenta o al desinstalar la aplicación.
            </p>
          </section>

          <section id="seguridad" aria-labelledby="t-seguridad">
            <h2 id="t-seguridad">{titulo('seguridad')}</h2>
            <p>
              Toda la comunicación entre la aplicación y la plataforma viaja cifrada por HTTPS. En la plataforma, el acceso a los datos está limitado por empresa y por permisos: cada proveedor solo ve los datos de sus propios clientes.
            </p>
            <p>
              Tus datos se conservan mientras tengas una línea activa con tu proveedor y, después, durante el tiempo que exijan las normas de telecomunicaciones, contables o tributarias. Cumplido ese plazo, se eliminan o se anonimizan.
            </p>
          </section>

          <section id="derechos" aria-labelledby="t-derechos">
            <h2 id="t-derechos">{titulo('derechos')}</h2>
            <p>Como titular de los datos tienes derecho a:</p>
            <ul className="gp-lista">
              {DERECHOS.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
            <p>
              <strong>Cómo ejercerlos:</strong> escríbele a tu proveedor por sus canales de atención, o a Guajiranet en <Correo />, indicando tu nombre, tu cédula, tu línea y lo que pides. Las consultas se responden en máximo 10 días hábiles y los reclamos en máximo 15 días hábiles, con las prórrogas que permite la ley.
            </p>
            <div id="eliminar-cuenta" className="gp-recuadro">
              <p>
                <strong>Eliminar tu cuenta desde la aplicación:</strong> entra a G-SIM y usa la opción "Eliminar mi cuenta". Se borran tu nombre, cédula, fechas, celular, correo y dirección. Tu línea no se cancela: se conservan solo el número de la SIM y el de la línea para poder atenderla. Para cancelar la línea, comunícate con tu proveedor.
              </p>
              <p>
                <strong>Eliminar tu cuenta sin la aplicación:</strong> comunícate con soporte escribiendo a <Correo /> con el asunto "Eliminar mi cuenta de G-SIM", e indica tu nombre, tu número de cédula y tu número de línea. También puedes llamar al <Telefono />. Tu solicitud se atiende como una petición, en máximo 15 días hábiles, y te confirmaremos cuando tus datos hayan sido eliminados.
              </p>
            </div>
          </section>

          <section id="contacto" aria-labelledby="t-contacto">
            <h2 id="t-contacto">{titulo('contacto')}</h2>
            <p>
              G-SIM está dirigida a mayores de 18 años, porque activar una línea requiere ser el titular con cédula de ciudadanía. No recogemos a sabiendas datos de menores de edad.
            </p>
            <p>
              Podemos actualizar esta política. Si el cambio es importante, te lo avisaremos por los canales de comunicación disponibles y, cuando la ley lo exija, te pediremos aceptarla de nuevo. La fecha de la última actualización aparece al inicio de esta página.
            </p>
            <p>
              <strong>Contacto:</strong> GUAJIRANET ISP S.A.S. · Carrera 4 No. 4-96, barrio Centro, Albania, La Guajira · <Correo /> · <Telefono />.
            </p>
          </section>
        </main>
      </div>

      <footer className="gp-pie">
        <div className="gp-ancho">
          <p>
            <strong>GUAJIRANET ISP S.A.S.</strong> · NIT 901201509-8
          </p>
          <p>Carrera 4 No. 4-96, barrio Centro, Albania, La Guajira, Colombia</p>
          <p>
            <Correo /> · <Telefono />
          </p>
        </div>
      </footer>
    </div>
  )
}
