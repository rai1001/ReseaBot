import { useState } from 'react'
import { Star, MessageSquare, Check, ChevronDown, Loader2, RefreshCw, Send, Clock, Shield, Zap, ArrowRight } from 'lucide-react'
import './index.css'

// ── Demo data ───────────────────────────────────────────────────
const EXAMPLES = [
  { stars: 5, author: 'Maria G.', text: 'Servicio rapido y muy amables. La comida estaba buenisima, volveremos seguro.' },
  { stars: 2, author: 'Carlos P.', text: 'Tardaron 45 minutos en traernos el segundo plato. El camarero ni se disculpo.' },
  { stars: 4, author: 'Ana R.', text: 'Muy buen sitio para ir con amigos. Los pintxos estaban bien, aunque algo caros para el tamano.' },
  { stars: 1, author: 'Pedro L.', text: 'Reservamos para 8 personas y la mesa no estaba preparada. Esperamos 20 minutos de pie. Decepcionante.' },
  { stars: 5, author: 'Laura M.', text: 'Todo genial, repetiré.' },
]

const TONES = [
  { id: 'cercano', label: 'Cercano' },
  { id: 'profesional', label: 'Profesional' },
  { id: 'calido', label: 'Calido' },
  { id: 'directo', label: 'Directo' },
]

function Stars({ n }: { n: number }) {
  return (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map(i => (
        <Star key={i} size={13} className={i <= n ? 'fill-yellow-400 text-yellow-400' : 'text-zinc-700'} />
      ))}
    </div>
  )
}

// ── Interactive Demo ────────────────────────────────────────────
function Demo() {
  const [text, setText] = useState('')
  const [stars, setStars] = useState(5)
  const [tone, setTone] = useState('cercano')
  const [response, setResponse] = useState('')
  const [loading, setLoading] = useState(false)
  const [apiKey, setApiKey] = useState('')
  const [showKey, setShowKey] = useState(false)

  const pickExample = (ex: typeof EXAMPLES[0]) => {
    setText(ex.text)
    setStars(ex.stars)
    setResponse('')
  }

  const generate = async () => {
    if (!text.trim()) return
    if (!apiKey) { setShowKey(true); return }

    setLoading(true)
    setResponse('')
    const severity = stars >= 4 ? 'positiva' : stars >= 3 ? 'neutra' : 'negativa'

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 250,
          messages: [{ role: 'user', content: `Eres el dueno de un restaurante en Espana. Genera UNA respuesta a esta resena de Google.

Resena (${stars} estrellas, ${severity}): "${text}"
Tono: ${tone}
Firma como: "El equipo"

Reglas:
- Maximo 3 frases
- Suena humano y local, no corporativo
- Si es negativa: reconoce, no te pongas a la defensiva, invita a volver
- Si es positiva: agradece con calidez, menciona algo del comentario
- NO uses emojis excesivos
- Espanol de Espana

Responde SOLO con el texto de la respuesta.` }],
        }),
      })
      if (!res.ok) throw new Error(await res.text())
      const data = await res.json()
      setResponse(data.content[0].text)
    } catch (err: unknown) {
      setResponse(err instanceof Error ? `Error: ${err.message}` : 'Error al generar')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section id="demo" className="max-w-2xl mx-auto px-4 py-20">
      <p className="text-xs text-indigo-400 font-medium uppercase tracking-wider text-center mb-2">Demo interactiva</p>
      <h2 className="text-2xl md:text-3xl font-bold text-center mb-2">Pruebalo con una resena real</h2>
      <p className="text-zinc-500 text-center text-sm mb-8">Pega una resena o elige un ejemplo. Mira como responderia.</p>

      {/* Examples */}
      <div className="flex flex-wrap gap-2 justify-center mb-6">
        {EXAMPLES.map((r, i) => (
          <button key={i} onClick={() => pickExample(r)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-zinc-800 hover:border-indigo-500/50 text-xs text-zinc-400 hover:text-white transition bg-zinc-900/50">
            <Stars n={r.stars} />
            <span className="truncate max-w-[100px]">{r.text.slice(0, 20)}...</span>
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-5 mb-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex gap-0.5">
            {[1,2,3,4,5].map(i => (
              <button key={i} onClick={() => { setStars(i); setResponse('') }}>
                <Star size={18} className={i <= stars ? 'fill-yellow-400 text-yellow-400' : 'text-zinc-700 hover:text-zinc-500'} />
              </button>
            ))}
          </div>
          <span className="text-[11px] text-zinc-600">{stars} estrella{stars !== 1 ? 's' : ''}</span>
        </div>
        <textarea value={text} onChange={e => { setText(e.target.value); setResponse('') }}
          placeholder="Pega aqui una resena de tu negocio..."
          rows={3} className="w-full bg-transparent text-white placeholder-zinc-700 text-sm resize-none focus:outline-none leading-relaxed" />
      </div>

      {/* Tone */}
      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <span className="text-[11px] text-zinc-600">Tono:</span>
        {TONES.map(t => (
          <button key={t.id} onClick={() => { setTone(t.id); setResponse('') }}
            className={`px-3 py-1 rounded-full text-xs font-medium transition ${
              tone === t.id ? 'bg-indigo-600 text-white' : 'bg-zinc-800/80 text-zinc-500 hover:text-white'
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* API key */}
      {showKey && !apiKey && (
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-lg p-4 mb-4 animate-fade-in">
          <p className="text-xs text-zinc-500 mb-2">Para la demo, tu API key de Anthropic (no se almacena):</p>
          <input type="password" placeholder="sk-ant-..." onChange={e => setApiKey(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500" />
        </div>
      )}

      {/* Generate */}
      <button onClick={generate} disabled={loading || !text.trim()}
        className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 text-white font-semibold text-sm rounded-xl px-6 py-3.5 transition mb-6">
        {loading ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}
        {loading ? 'Generando...' : 'Ver como responderia ReseaBot'}
      </button>

      {/* Response */}
      {response && !response.startsWith('Error') && (
        <div className="bg-zinc-900/80 border border-indigo-500/20 rounded-xl p-5 animate-fade-in">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 rounded-full bg-indigo-600/20 flex items-center justify-center">
              <MessageSquare size={14} className="text-indigo-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-white">Respuesta propuesta</p>
              <p className="text-[10px] text-zinc-600">Tono {tone} · Generada en segundos</p>
            </div>
          </div>
          <p className="text-sm text-zinc-300 leading-relaxed mb-4">{response}</p>
          <div className="flex gap-2">
            <button className="flex items-center gap-1.5 px-4 py-2 bg-green-600/90 hover:bg-green-600 text-white text-xs font-medium rounded-lg transition">
              <Check size={13} /> Aprobar
            </button>
            <button onClick={() => { setResponse(''); generate() }}
              className="flex items-center gap-1.5 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 text-xs font-medium rounded-lg transition">
              <RefreshCw size={13} /> Regenerar
            </button>
          </div>
        </div>
      )}
      {response && response.startsWith('Error') && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-sm text-red-400 animate-fade-in">{response}</div>
      )}
    </section>
  )
}

// ── CTA Form ────────────────────────────────────────────────────
function CTAForm() {
  const [name, setName] = useState('')
  const [biz, setBiz] = useState('')
  const [city, setCity] = useState('')
  const [wa, setWa] = useState('')
  const [web, setWeb] = useState('')
  const [sent, setSent] = useState(false)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (biz && wa) setSent(true)
    // TODO: save to Supabase rb_leads
  }

  if (sent) return (
    <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-8 text-center animate-fade-in">
      <Check size={36} className="mx-auto text-green-400 mb-3" />
      <p className="text-green-300 font-semibold mb-1">Recibido</p>
      <p className="text-sm text-zinc-400">Te preparamos tus primeras respuestas y te contactamos por WhatsApp en menos de 24h.</p>
    </div>
  )

  return (
    <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto">
      <input value={name} onChange={e => setName(e.target.value)} placeholder="Tu nombre" className="bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500" />
      <input value={biz} onChange={e => setBiz(e.target.value)} placeholder="Nombre del negocio *" required className="bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500" />
      <input value={city} onChange={e => setCity(e.target.value)} placeholder="Ciudad" className="bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500" />
      <input value={wa} onChange={e => setWa(e.target.value)} placeholder="WhatsApp *" required type="tel" className="bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500" />
      <input value={web} onChange={e => setWeb(e.target.value)} placeholder="Web o perfil de Google (opcional)" className="sm:col-span-2 bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500" />
      <button type="submit" className="sm:col-span-2 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-lg px-6 py-3.5 transition">
        <Send size={15} /> Quiero mi prueba
      </button>
      <p className="sm:col-span-2 text-[10px] text-zinc-700 text-center">Te ensenamos respuestas reales de tu negocio antes de que decidas nada.</p>
    </form>
  )
}

// ── FAQ ─────────────────────────────────────────────────────────
function FAQ({ q, a }: { q: string; a: string }) {
  return (
    <details className="border-b border-zinc-800/60 py-4 group">
      <summary className="text-sm font-medium text-white cursor-pointer flex items-center justify-between pr-2">
        {q}
        <ChevronDown size={14} className="text-zinc-600 group-open:rotate-180 transition-transform flex-shrink-0" />
      </summary>
      <p className="text-xs text-zinc-500 mt-2.5 leading-relaxed">{a}</p>
    </details>
  )
}

// ── Main ────────────────────────────────────────────────────────
export default function App() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">

      {/* Nav */}
      <nav className="flex items-center justify-between px-5 py-4 max-w-4xl mx-auto">
        <div className="flex items-center gap-2">
          <MessageSquare size={18} className="text-indigo-500" />
          <span className="font-bold text-sm">ReseaBot</span>
        </div>
        <a href="#prueba" className="text-xs text-zinc-500 hover:text-white transition">
          Quiero probarlo <ArrowRight size={11} className="inline ml-0.5" />
        </a>
      </nav>

      {/* ── 1. Hero ──────────────────────────────────────────── */}
      <section className="max-w-3xl mx-auto px-4 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/15 rounded-full px-4 py-1.5 mb-6 animate-fade-in">
          <span className="text-[11px] text-indigo-300">Para bares, restaurantes y negocios locales</span>
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight leading-[1.15] mb-5 animate-fade-in-delay">
          Responde resenas como tu,<br />
          <span className="text-indigo-400">sin perder tiempo escribiendolas.</span>
        </h1>
        <p className="text-base text-zinc-500 max-w-xl mx-auto mb-8 leading-relaxed animate-fade-in-delay-2">
          ReseaBot prepara respuestas en la voz real de tu negocio y te las envia por WhatsApp para aprobarlas en segundos.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 animate-fade-in-delay-2">
          <a href="#demo" className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl px-7 py-3.5 transition">
            Quiero ver como funciona
          </a>
          <a href="#prueba" className="text-sm text-zinc-500 hover:text-white transition">
            Probarlo con mis resenas <ArrowRight size={13} className="inline ml-0.5" />
          </a>
        </div>
        <p className="text-[11px] text-zinc-700 mt-4">Sin dashboard complicado. Sin respuestas roboticas. Sin perder el control.</p>
      </section>

      {/* ── 2. Problema ──────────────────────────────────────── */}
      <section className="max-w-2xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-center mb-4">Responder resenas da pereza.<br />No responderlas sale caro.</h2>
        <p className="text-sm text-zinc-500 text-center leading-relaxed max-w-lg mx-auto mb-6">
          Las resenas se acumulan porque nadie tiene tiempo para ponerse a redactar bien, menos aun en mitad del servicio.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-lg mx-auto">
          {['No contestas', 'Contestas tarde', 'Suenas a robot'].map((p, i) => (
            <div key={i} className="bg-red-500/5 border border-red-500/10 rounded-lg px-4 py-3 text-center">
              <p className="text-xs text-red-400/80">{p}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-zinc-600 text-center mt-4">Y eso se nota.</p>
      </section>

      {/* ── 3. Solucion ──────────────────────────────────────── */}
      <section className="max-w-3xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-center mb-3">ReseaBot te deja la respuesta casi hecha.<br />Tu solo decides.</h2>
        <p className="text-xs text-zinc-600 text-center mb-10">No tienes que escribir. Solo decidir si esa respuesta ya esta bien.</p>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { n: '1', t: 'Detectamos', d: 'Nueva resena en Google' },
            { n: '2', t: 'Generamos', d: 'Respuesta en tu tono' },
            { n: '3', t: 'Enviamos', d: 'Te llega por WhatsApp' },
            { n: '4', t: 'Apruebas', d: 'Un toque, 10 segundos' },
            { n: '5', t: 'Publicamos', d: 'Sin copiar ni pegar' },
          ].map((s, i) => (
            <div key={i} className="bg-zinc-900/50 border border-zinc-800/60 rounded-xl p-4 text-center">
              <div className="w-7 h-7 rounded-full bg-indigo-600/15 flex items-center justify-center mx-auto mb-2 text-[11px] font-bold text-indigo-400">{s.n}</div>
              <p className="font-semibold text-white text-xs mb-0.5">{s.t}</p>
              <p className="text-[10px] text-zinc-600">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── 4. Demo visual (conversacion) ────────────────────── */}
      <section className="max-w-md mx-auto px-4 py-16">
        <p className="text-xs text-indigo-400 font-medium uppercase tracking-wider text-center mb-3">Asi de simple</p>
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 space-y-4">
          {/* Review bubble */}
          <div className="bg-zinc-800/50 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Stars n={5} />
              <span className="text-[10px] text-zinc-600">Maria G.</span>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">"Muy buena atencion y todo rapido"</p>
          </div>
          {/* Response bubble */}
          <div className="bg-indigo-600/10 border border-indigo-500/15 rounded-xl p-4">
            <p className="text-[10px] text-indigo-400 mb-1.5 font-medium">Respuesta propuesta</p>
            <p className="text-xs text-zinc-300 leading-relaxed">
              "Muchas gracias por tu resena, Maria. Nos alegra saber que te sentiste bien atendida y que todo fue rapido. Esperamos verte de nuevo pronto."
            </p>
          </div>
          {/* Buttons */}
          <div className="flex gap-2">
            <span className="px-3 py-1.5 bg-green-600/80 text-white text-[11px] font-medium rounded-lg">Aprobar</span>
            <span className="px-3 py-1.5 bg-zinc-800 text-zinc-400 text-[11px] font-medium rounded-lg">Mas cercana</span>
            <span className="px-3 py-1.5 bg-zinc-800 text-zinc-400 text-[11px] font-medium rounded-lg">Mas corta</span>
            <span className="px-3 py-1.5 bg-zinc-800 text-zinc-400 text-[11px] font-medium rounded-lg">Editar</span>
          </div>
        </div>
        <p className="text-[11px] text-zinc-700 text-center mt-3">Esto es lo que recibe el dueno. No un panel enorme.</p>
      </section>

      {/* ── 5. Diferencial ───────────────────────────────────── */}
      <section className="max-w-3xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-center mb-8">No responde como un robot.<br />Responde como tu negocio.</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { icon: <MessageSquare size={18} />, title: 'Tu tono', desc: 'Aprende como hablas tu: mas cercano, mas serio, mas directo o mas calido.' },
            { icon: <Shield size={18} />, title: 'Tu contexto', desc: 'Usa informacion real de tu negocio para evitar respuestas genericas.' },
            { icon: <Check size={18} />, title: 'Tu control', desc: 'Nada se publica sin tu visto bueno, salvo que tu lo actives.' },
          ].map((b, i) => (
            <div key={i} className="bg-zinc-900/40 border border-zinc-800/50 rounded-xl p-5">
              <div className="w-9 h-9 rounded-full bg-indigo-600/10 flex items-center justify-center mb-3 text-indigo-400">{b.icon}</div>
              <p className="font-semibold text-white text-sm mb-1">{b.title}</p>
              <p className="text-xs text-zinc-500 leading-relaxed">{b.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── 6. Contra el sustituto ───────────────────────────── */}
      <section className="max-w-2xl mx-auto px-4 py-12 text-center">
        <h2 className="text-xl font-bold mb-3">No compites contra software.<br />Compites contra el "ya lo hare luego".</h2>
        <p className="text-sm text-zinc-500 max-w-md mx-auto leading-relaxed">
          ReseaBot no intenta reemplazarte. Te quita el trabajo repetitivo para que no dejes las resenas abandonadas ni tengas que pensar cada respuesta desde cero.
        </p>
      </section>

      {/* ── 7. Para quien ────────────────────────────────────── */}
      <section className="max-w-2xl mx-auto px-4 py-12">
        <h2 className="text-xl font-bold text-center mb-4">Pensado para negocios que quieren sonar humanos</h2>
        <div className="flex flex-wrap gap-2 justify-center">
          {['Restaurantes', 'Bares', 'Cafeterias', 'Clinicas', 'Peluquerias', 'Estetica', 'Gimnasios', 'Talleres', 'Comercios locales'].map(s => (
            <span key={s} className="px-3 py-1.5 bg-zinc-900/60 border border-zinc-800/50 rounded-full text-xs text-zinc-400">{s}</span>
          ))}
        </div>
        <p className="text-[11px] text-zinc-600 text-center mt-4">Si recibes resenas con frecuencia y te importa como suena tu negocio, esto es para ti.</p>
      </section>

      {/* ── 8. Beneficios ────────────────────────────────────── */}
      <section className="max-w-3xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-center mb-8">Lo que ganas</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: <Send size={16} />, title: 'Respondes mas', desc: 'Sin acumular resenas durante semanas.' },
            { icon: <Clock size={16} />, title: 'Tardas menos', desc: 'La mayoria se aprueban en segundos.' },
            { icon: <MessageSquare size={16} />, title: 'Mantienes tu voz', desc: 'No suena a plantilla ni a corporativo.' },
            { icon: <Shield size={16} />, title: 'Reduces errores', desc: 'Especialmente en resenas delicadas.' },
          ].map((b, i) => (
            <div key={i} className="text-center">
              <div className="w-9 h-9 rounded-full bg-indigo-600/10 flex items-center justify-center mx-auto mb-2.5 text-indigo-400">{b.icon}</div>
              <p className="font-semibold text-white text-xs mb-0.5">{b.title}</p>
              <p className="text-[11px] text-zinc-600">{b.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Demo interactiva ─────────────────────────────────── */}
      <Demo />

      {/* ── 9. Objeciones ────────────────────────────────────── */}
      <section className="max-w-xl mx-auto px-4 py-16">
        <h2 className="text-xl font-bold text-center mb-6">Lo normal es pensar esto</h2>
        <FAQ q="No quiero que una IA responda por mi" a="Perfecto. Por eso tu apruebas antes de publicar. Nada sale sin tu OK." />
        <FAQ q="No quiero sonar falso" a="Precisamente por eso ReseaBot aprende tu tono y tus formas. No es un generador generico." />
        <FAQ q="No quiero otra herramienta mas" a="No hace falta vivir dentro de un dashboard. Lo recibes en WhatsApp." />
        <FAQ q="Yo ya puedo usar ChatGPT" a="Si, pero ChatGPT no detecta la resena, no recuerda tu negocio cada vez, no te lo deja listo ni lo publica." />
        <FAQ q="Que pasa con mis datos?" a="Tus datos son tuyos. Cumplimiento RGPD. No entrenamos modelos con datos de tu negocio." />
      </section>

      {/* ── 10. Pricing ──────────────────────────────────────── */}
      <section id="precio" className="max-w-2xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-center mb-2">Empieza sin complicarte</h2>
        <p className="text-zinc-600 text-center text-xs mb-8">Sin permanencia. Cancela cuando quieras.</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-6">
            <p className="text-[11px] text-zinc-600 uppercase tracking-wider mb-1">ReseaBot Local</p>
            <p className="text-3xl font-bold text-white mb-0.5">39<span className="text-base text-zinc-600">&euro;/mes</span></p>
            <p className="text-[11px] text-zinc-600 mb-5">1 local · Google Reviews</p>
            <ul className="space-y-2">
              {['Respuestas en tu tono', 'Aprobacion por WhatsApp', 'Publicacion directa en Google', 'Memoria basica del negocio', 'Escalado de negativas'].map((f, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-zinc-400"><Check size={13} className="text-indigo-400 mt-0.5 flex-shrink-0" /> {f}</li>
              ))}
            </ul>
          </div>
          <div className="bg-zinc-900/60 border-2 border-indigo-500/40 rounded-xl p-6 relative">
            <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[9px] font-bold px-3 py-0.5 rounded-full uppercase tracking-wider">Recomendado</div>
            <p className="text-[11px] text-zinc-600 uppercase tracking-wider mb-1">ReseaBot Pro</p>
            <p className="text-3xl font-bold text-white mb-0.5">59<span className="text-base text-zinc-600">&euro;/mes</span></p>
            <p className="text-[11px] text-zinc-600 mb-5">1 local · Ilimitado · Avanzado</p>
            <ul className="space-y-2">
              {['Todo lo de Local', 'Varios perfiles de tono', 'Respuestas mas personalizadas', 'Soporte prioritario', 'Multi-ubicacion / alto volumen'].map((f, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-zinc-400"><Check size={13} className="text-indigo-400 mt-0.5 flex-shrink-0" /> {f}</li>
              ))}
            </ul>
          </div>
        </div>
        <p className="text-center text-[11px] text-zinc-700 mt-4">
          Setup de tono y memoria: pago unico. <span className="text-indigo-400">Gratis si contratas anual.</span>
        </p>
      </section>

      {/* ── 11. CTA final ────────────────────────────────────── */}
      <section id="prueba" className="max-w-2xl mx-auto px-4 py-20">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-2">Prueba ReseaBot con tus propias resenas</h2>
        <p className="text-sm text-zinc-500 text-center mb-8 max-w-md mx-auto">
          Te ensenamos como responderia a resenas reales de tu negocio antes de que tengas que decidir nada.
        </p>
        <CTAForm />
      </section>

      {/* ── 12. Cierre ───────────────────────────────────────── */}
      <section className="max-w-2xl mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-bold mb-2">Tus resenas no necesitan mas IA.<br />Necesitan menos friccion.</h2>
        <p className="text-sm text-zinc-600 mb-6">ReseaBot hace el trabajo pesado y te deja el control.</p>
        <a href="#prueba" className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl px-7 py-3.5 transition">
          <Zap size={15} /> Quiero mi prueba
        </a>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800/40 py-8 text-center">
        <div className="flex items-center justify-center gap-2 mb-1.5">
          <MessageSquare size={14} className="text-indigo-500" />
          <span className="font-bold text-xs">ReseaBot</span>
        </div>
        <p className="text-[10px] text-zinc-700">Por Nevoxio · A Coruna, Espana</p>
      </footer>
    </div>
  )
}
