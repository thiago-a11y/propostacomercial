import { useState } from "react"

interface Proposta {
  id: number
  cliente: string
  titulo: string
  valor: number
  status: "rascunho" | "enviada" | "aprovada" | "rejeitada"
  data: string
  validade: string
  itens: { descricao: string; qtd: number; unitario: number }[]
}

let nextId = 4
const SEED: Proposta[] = [
  { id: 1, cliente: "Empresa ABC Ltda", titulo: "Implantacao ERP", valor: 45000, status: "enviada", data: "2026-04-01", validade: "2026-04-30", itens: [{ descricao: "Licenca ERP", qtd: 1, unitario: 25000 }, { descricao: "Implantacao", qtd: 1, unitario: 15000 }, { descricao: "Treinamento", qtd: 1, unitario: 5000 }] },
  { id: 2, cliente: "Tech Solutions SA", titulo: "Desenvolvimento App Mobile", valor: 32000, status: "aprovada", data: "2026-03-15", validade: "2026-04-15", itens: [{ descricao: "UI/UX Design", qtd: 1, unitario: 8000 }, { descricao: "Desenvolvimento", qtd: 1, unitario: 20000 }, { descricao: "Publicacao", qtd: 1, unitario: 4000 }] },
  { id: 3, cliente: "Comercial Delta", titulo: "Website Institucional", valor: 12000, status: "rascunho", data: "2026-04-05", validade: "2026-05-05", itens: [{ descricao: "Design", qtd: 1, unitario: 4000 }, { descricao: "Desenvolvimento", qtd: 1, unitario: 6000 }, { descricao: "SEO", qtd: 1, unitario: 2000 }] },
]

const STATUS_CONFIG = {
  rascunho: { cor: "text-gray-400 bg-gray-500/10 border-gray-500/20", label: "Rascunho" },
  enviada: { cor: "text-blue-400 bg-blue-500/10 border-blue-500/20", label: "Enviada" },
  aprovada: { cor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", label: "Aprovada" },
  rejeitada: { cor: "text-red-400 bg-red-500/10 border-red-500/20", label: "Rejeitada" },
}

export default function App() {
  const [propostas, setPropostas] = useState<Proposta[]>(SEED)
  const [tela, setTela] = useState<"lista" | "nova" | "detalhe">("lista")
  const [selecionada, setSelecionada] = useState<Proposta | null>(null)
  const [form, setForm] = useState({ cliente: "", titulo: "", validade: "" })
  const [itens, setItens] = useState([{ descricao: "", qtd: 1, unitario: 0 }])
  const [filtro, setFiltro] = useState("")

  const fmt = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
  const totalItens = itens.reduce((s, i) => s + i.qtd * i.unitario, 0)

  const totalGeral = propostas.reduce((s, p) => s + p.valor, 0)
  const totalAprovadas = propostas.filter(p => p.status === "aprovada").reduce((s, p) => s + p.valor, 0)
  const totalPendentes = propostas.filter(p => p.status === "enviada").reduce((s, p) => s + p.valor, 0)

  const criar = () => {
    if (!form.cliente || !form.titulo || itens.length === 0) return
    const nova: Proposta = {
      id: nextId++, cliente: form.cliente, titulo: form.titulo,
      valor: totalItens, status: "rascunho",
      data: new Date().toISOString().split("T")[0],
      validade: form.validade || new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
      itens: itens.filter(i => i.descricao && i.unitario > 0),
    }
    setPropostas(p => [...p, nova])
    setForm({ cliente: "", titulo: "", validade: "" })
    setItens([{ descricao: "", qtd: 1, unitario: 0 }])
    setTela("lista")
  }

  const mudarStatus = (id: number, status: Proposta["status"]) => {
    setPropostas(p => p.map(x => x.id === id ? { ...x, status } : x))
    if (selecionada?.id === id) setSelecionada(prev => prev ? { ...prev, status } : prev)
  }

  const lista = filtro ? propostas.filter(p => p.cliente.toLowerCase().includes(filtro.toLowerCase()) || p.titulo.toLowerCase().includes(filtro.toLowerCase())) : propostas

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <header className="bg-gray-900/80 backdrop-blur-xl border-b border-gray-800 px-4 py-3 flex items-center justify-between sticky top-0 z-10">
        <h1 className="text-lg font-bold bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">Proposta Elite</h1>
        <button onClick={() => setTela("nova")} className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500/15 text-amber-400 border border-amber-500/25 hover:bg-amber-500/25 transition-all">+ Nova</button>
      </header>

      <div className="max-w-2xl mx-auto p-4 space-y-4">
        {tela === "lista" && (<>
          {/* KPIs */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-gray-900 rounded-2xl p-3 border border-gray-800">
              <div className="text-[10px] text-gray-500">Total Propostas</div>
              <div className="text-lg font-bold text-gray-200">{fmt(totalGeral)}</div>
              <div className="text-[10px] text-gray-600">{propostas.length} propostas</div>
            </div>
            <div className="bg-gray-900 rounded-2xl p-3 border border-gray-800">
              <div className="text-[10px] text-gray-500">Aprovadas</div>
              <div className="text-lg font-bold text-emerald-400">{fmt(totalAprovadas)}</div>
            </div>
            <div className="bg-gray-900 rounded-2xl p-3 border border-gray-800">
              <div className="text-[10px] text-gray-500">Pendentes</div>
              <div className="text-lg font-bold text-blue-400">{fmt(totalPendentes)}</div>
            </div>
          </div>

          <input type="text" placeholder="Buscar cliente ou titulo..." value={filtro} onChange={e => setFiltro(e.target.value)}
            className="w-full px-4 py-2 rounded-xl text-sm bg-gray-900 border border-gray-800 text-gray-200 placeholder-gray-600 focus:border-amber-500 focus:outline-none" />

          {lista.slice().reverse().map(p => (
            <div key={p.id} onClick={() => { setSelecionada(p); setTela("detalhe") }}
              className="bg-gray-900 rounded-xl p-4 border border-gray-800 cursor-pointer hover:border-gray-700 transition-all">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold text-gray-200">{p.titulo}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${STATUS_CONFIG[p.status].cor}`}>{STATUS_CONFIG[p.status].label}</span>
              </div>
              <div className="flex justify-between text-xs text-gray-500">
                <span>{p.cliente}</span>
                <span className="font-bold text-amber-400">{fmt(p.valor)}</span>
              </div>
              <div className="text-[10px] text-gray-600 mt-1">Validade: {p.validade}</div>
            </div>
          ))}
        </>)}

        {tela === "nova" && (
          <div className="bg-gray-900 rounded-2xl p-5 border border-gray-800 space-y-4">
            <div className="flex justify-between"><h2 className="text-sm font-bold">Nova Proposta</h2><button onClick={() => setTela("lista")} className="text-gray-500">x</button></div>
            <input placeholder="Cliente" value={form.cliente} onChange={e => setForm(f => ({ ...f, cliente: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl text-sm bg-gray-800 border border-gray-700 text-gray-200 focus:border-amber-500 focus:outline-none" />
            <input placeholder="Titulo da proposta" value={form.titulo} onChange={e => setForm(f => ({ ...f, titulo: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl text-sm bg-gray-800 border border-gray-700 text-gray-200 focus:border-amber-500 focus:outline-none" />
            <input type="date" value={form.validade} onChange={e => setForm(f => ({ ...f, validade: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl text-sm bg-gray-800 border border-gray-700 text-gray-200 focus:border-amber-500 focus:outline-none" />
            <div>
              <div className="flex justify-between items-center mb-2"><span className="text-xs font-bold text-gray-400">Itens</span>
                <button onClick={() => setItens(i => [...i, { descricao: "", qtd: 1, unitario: 0 }])} className="text-[10px] text-amber-400">+ Item</button>
              </div>
              {itens.map((item, idx) => (
                <div key={idx} className="flex gap-2 mb-2">
                  <input placeholder="Descricao" value={item.descricao} onChange={e => { const n = [...itens]; n[idx].descricao = e.target.value; setItens(n) }} className="flex-1 px-3 py-2 rounded-lg text-xs bg-gray-800 border border-gray-700 text-gray-200" />
                  <input type="number" placeholder="Qtd" value={item.qtd || ""} onChange={e => { const n = [...itens]; n[idx].qtd = Number(e.target.value) || 0; setItens(n) }} className="w-16 px-2 py-2 rounded-lg text-xs text-center bg-gray-800 border border-gray-700 text-gray-200" />
                  <input type="number" placeholder="Valor" value={item.unitario || ""} onChange={e => { const n = [...itens]; n[idx].unitario = Number(e.target.value) || 0; setItens(n) }} className="w-24 px-2 py-2 rounded-lg text-xs bg-gray-800 border border-gray-700 text-gray-200" />
                  <button onClick={() => setItens(i => i.filter((_, j) => j !== idx))} className="text-red-400 text-xs px-1">x</button>
                </div>
              ))}
              <div className="text-right text-sm font-bold text-amber-400 mt-1">Total: {fmt(totalItens)}</div>
            </div>
            <button onClick={criar} className="w-full py-3 rounded-xl text-sm font-bold bg-gradient-to-r from-amber-500 to-orange-500 text-white">Criar Proposta</button>
          </div>
        )}

        {tela === "detalhe" && selecionada && (
          <div className="bg-gray-900 rounded-2xl p-5 border border-gray-800 space-y-4">
            <div className="flex justify-between"><h2 className="text-sm font-bold">{selecionada.titulo}</h2><button onClick={() => setTela("lista")} className="text-gray-500">x</button></div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div><span className="text-gray-500">Cliente:</span><p className="font-medium text-gray-200">{selecionada.cliente}</p></div>
              <div><span className="text-gray-500">Valor:</span><p className="font-bold text-amber-400 text-lg">{fmt(selecionada.valor)}</p></div>
              <div><span className="text-gray-500">Data:</span><p className="text-gray-300">{selecionada.data}</p></div>
              <div><span className="text-gray-500">Validade:</span><p className="text-gray-300">{selecionada.validade}</p></div>
            </div>
            <div><span className="text-xs font-bold text-gray-400">Itens</span>
              <div className="mt-2 space-y-1">
                {selecionada.itens.map((i, idx) => (
                  <div key={idx} className="flex justify-between text-xs bg-gray-800 rounded-lg px-3 py-2">
                    <span className="text-gray-300">{i.descricao}</span>
                    <span className="text-gray-400">{i.qtd}x {fmt(i.unitario)} = <b className="text-amber-400">{fmt(i.qtd * i.unitario)}</b></span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              {selecionada.status === "rascunho" && <button onClick={() => mudarStatus(selecionada.id, "enviada")} className="flex-1 py-2 rounded-xl text-xs font-bold bg-blue-500/15 text-blue-400 border border-blue-500/25">Enviar</button>}
              {selecionada.status === "enviada" && (<>
                <button onClick={() => mudarStatus(selecionada.id, "aprovada")} className="flex-1 py-2 rounded-xl text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">Aprovar</button>
                <button onClick={() => mudarStatus(selecionada.id, "rejeitada")} className="flex-1 py-2 rounded-xl text-xs font-bold bg-red-500/15 text-red-400 border border-red-500/25">Rejeitar</button>
              </>)}
              <button onClick={() => { setPropostas(p => p.filter(x => x.id !== selecionada.id)); setTela("lista") }} className="px-3 py-2 rounded-xl text-xs bg-gray-800 text-gray-500">Excluir</button>
            </div>
          </div>
        )}

        <p className="text-center text-[10px] text-gray-700 mt-6 pb-8">Proposta Elite - Synerium Factory</p>
      </div>
    </div>
  )
}
