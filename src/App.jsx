import { useState, useMemo, useEffect } from "react";

/* ------------------------------------------------------------------ *
 *  DADOS TÉCNICOS — transcritos do material de referência do usuário
 *  (não alterar sem revisão clínica)
 * ------------------------------------------------------------------ */

const CLASSES = {
  sedativo: { nome: "Sedativos", cor: "#4F46E5", claro: "#EEF0FF" },
  analgesico: { nome: "Analgésicos", cor: "#0D9488", claro: "#E6F6F4" },
  bnm: { nome: "Bloqueadores neuromusculares", cor: "#D97706", claro: "#FDF3E3" },
};

const fmt = (n, casas = 2) => {
  if (!isFinite(n)) return "—";
  const v = Number(n.toFixed(casas));
  return v.toLocaleString("pt-BR", { maximumFractionDigits: casas });
};

const DROGAS = [
  {
    id: "midazolam",
    nome: "Midazolam",
    classe: "sedativo",
    apresentacao: "15 mg/3 mL (5 mg/mL); 50 mg/10 mL (5 mg/mL)",
    infusao: {
      diluicao: "2 ampolas (50 mg/10 mL) em 80 mL de SF 0,9%",
      concentracao: "1 mg/mL",
      unidade: "mg/kg/h",
      min: 0.05,
      max: 0.1,
      porKg: true,
      mlPorHora: (dose, peso) => (dose * peso) / 1,
      doseDeMl: (ml, peso) => (ml * 1) / peso,
      dica: "70 kg → 3,5 a 7 mL/h",
    },
    sri: {
      dose: "0,1 mg/kg",
      min: 0.1,
      max: 0.1,
      unidade: "mg/kg",
      preparo: "Puro (5 mg/mL)",
      mgParaMl: (mg) => mg / 5,
      dica: "70 kg → 7 mg → 1,4 mL",
    },
  },
  {
    id: "propofol",
    nome: "Propofol",
    classe: "sedativo",
    apresentacao: "200 mg/20 mL (10 mg/mL)",
    infusao: {
      diluicao: "Puro",
      concentracao: "10 mg/mL",
      unidade: "mcg/kg/min",
      min: 5,
      max: 50,
      porKg: true,
      mlPorHora: (dose, peso) => (dose * peso * 60) / 1000 / 10,
      doseDeMl: (ml, peso) => (ml * 10 * 1000) / 60 / peso,
      dica: "70 kg → 2,1 a 21 mL/h",
    },
    sri: {
      dose: "1 mg/kg",
      min: 1,
      max: 1,
      unidade: "mg/kg",
      preparo: "Puro (10 mg/mL)",
      mgParaMl: (mg) => mg / 10,
      dica: "70 kg → 70 mg → 7 mL",
    },
  },
  {
    id: "dexmedetomidina",
    nome: "Dexmedetomidina",
    apelido: "Precedex",
    classe: "sedativo",
    apresentacao: "200 mcg/2 mL (100 mcg/mL)",
    infusao: {
      diluicao: "2 ampolas em 96 mL de SF 0,9%",
      concentracao: "4 mcg/mL",
      unidade: "mcg/kg/h",
      min: 0.2,
      max: 1.2,
      porKg: true,
      mlPorHora: (dose, peso) => (dose * peso) / 4,
      doseDeMl: (ml, peso) => (ml * 4) / peso,
      dica: "70 kg → 3,5 a 21 mL/h",
    },
    sri: null,
  },
  {
    id: "etomidato",
    nome: "Etomidato",
    classe: "sedativo",
    apresentacao: "20 mg/10 mL (10 mg/mL)",
    infusao: null,
    sri: {
      dose: "0,3 mg/kg",
      min: 0.3,
      max: 0.3,
      unidade: "mg/kg",
      preparo: "Puro (10 mg/mL)",
      mgParaMl: (mg) => mg / 10,
      dica: "70 kg → 21 mg ≈ 10 mL (aproximadamente — 1 ampola)",
    },
  },
  {
    id: "fentanil",
    nome: "Fentanil",
    classe: "analgesico",
    apresentacao: "500 mcg/10 mL (50 mcg/mL)",
    infusao: {
      diluicao: "2 ampolas em 80 mL de SF 0,9%",
      concentracao: "10 mcg/mL",
      unidade: "mcg/h",
      min: 10,
      max: 100,
      porKg: false,
      mlPorHora: (dose) => dose / 10,
      doseDeMl: (ml) => ml * 10,
      dica: "10 a 100 mcg/hora → 1 a 10 mL/h (independe do peso)",
    },
    sri: {
      dose: "3 mcg/kg",
      min: 3,
      max: 3,
      unidade: "mcg/kg",
      preparo: "Puro (50 mcg/mL)",
      mgParaMl: (mcg) => mcg / 50,
      unidadeMassa: "mcg",
      dica: "70 kg → 210 mcg → 4 mL puro",
    },
  },
  {
    id: "ketamina",
    nome: "Ketamina",
    classe: "analgesico",
    apresentacao: "100 mg/2 mL (50 mg/mL); 500 mg/10 mL (50 mg/mL)",
    infusao: {
      diluicao: "1 ampola (500 mg/10 mL) em 90 mL de SF 0,9%",
      concentracao: "5 mg/mL",
      unidade: "mg/kg/h",
      min: 0.05,
      max: 0.4,
      porKg: true,
      mlPorHora: (dose, peso) => (dose * peso) / 5,
      doseDeMl: (ml, peso) => (ml * 5) / peso,
      dica: "70 kg → 0,7 a 5,6 mL/h",
    },
    sri: {
      dose: "1 mg/kg",
      min: 1,
      max: 1,
      unidade: "mg/kg",
      preparo: "Puro (50 mg/mL)",
      mgParaMl: (mg) => mg / 50,
      dica: "70 kg → 1,4 mL",
    },
  },
  {
    id: "succinilcolina",
    nome: "Succinilcolina",
    apelido: "Suxametônio",
    classe: "bnm",
    apresentacao: "Ampola com 100 mg (pó para reconstituição)",
    infusao: null,
    sri: {
      dose: "1 mg/kg",
      min: 1,
      max: 1,
      unidade: "mg/kg",
      preparo: "1 ampola em 10 mL de ABD (10 mg/mL)",
      mgParaMl: (mg) => mg / 10,
      dica: "70 kg → 70 mg → 7 mL",
    },
  },
  {
    id: "rocuronio",
    nome: "Rocurônio",
    classe: "bnm",
    apresentacao: "50 mg/10 mL (5 mg/mL)",
    infusao: {
      diluicao: "2 ampolas em 100 mL de SF 0,9%",
      concentracao: "1 mg/mL",
      unidade: "mcg/kg/min",
      min: 3,
      max: 12,
      porKg: true,
      mlPorHora: (dose, peso) => (dose * peso * 60) / 1000 / 1,
      doseDeMl: (ml, peso) => (ml * 1 * 1000) / 60 / peso,
      dica: "Material de referência: 70 kg → 2,5 a 10 mL/h",
    },
    sri: {
      dose: "0,6 – 1,2 mg/kg",
      min: 0.6,
      max: 1.2,
      unidade: "mg/kg",
      preparo: "Puro (5 mg/mL)",
      mgParaMl: (mg) => mg / 5,
      dica: "Material de referência: 70 kg → 1,7 a 3,4 mL",
    },
  },
];

/* ------------------------------------------------------------------ *
 *  NORADRENALINA — vasopressor (titulada em mL/h na bomba)
 * ------------------------------------------------------------------ */

const NORA = {
  apresentacao: "Ampola 8 mg/4 mL de hemitartarato = 4 mg de noradrenalina base (1 mg/mL)",
  diluicao: "2 ampolas (8 mL) em 92 mL de SF 0,9% — total 100 mL",
  mgTotal: 8,
  volumeTotal: 100,
  concentracao: 80, // mcg/mL
  alerta: 0.5, // mcg/kg/min — considerar vasopressina
  escalaMax: 1.0,
  doseDeMl: (ml, peso) => (ml * 80) / 60 / peso,
  mlDeDose: (dose, peso) => (dose * peso * 60) / 80,
  marcos: [0.05, 0.1, 0.2, 0.3, 0.5, 0.75, 1.0],
};

/* ------------------------------------------------------------------ */

const ORDEM_SRI = ["fentanil", "midazolam", "etomidato", "propofol", "ketamina", "succinilcolina", "rocuronio"];

export default function CalculadoraSedacaoSRI() {
  const [modo, setModo] = useState("sedacao");
  const [peso, setPeso] = useState("");
  const [sel, setSel] = useState({ sedacao: [], sri: [], nora: [] });
  const [vazoes, setVazoes] = useState({});
  const [copiado, setCopiado] = useState(false);

  const p = parseFloat(String(peso).replace(",", "."));
  const pesoOk = isFinite(p) && p > 0 && p <= 300;

  const lista = useMemo(() => {
    if (modo === "nora") return [];
    const base = modo === "sedacao" ? DROGAS.filter((d) => d.infusao) : DROGAS.filter((d) => d.sri);
    if (modo === "sri") {
      return [...base].sort((a, b) => ORDEM_SRI.indexOf(a.id) - ORDEM_SRI.indexOf(b.id));
    }
    return base;
  }, [modo]);

  const selecionados = sel[modo];

  const alternar = (id) =>
    setSel((s) => ({
      ...s,
      [modo]: s[modo].includes(id) ? s[modo].filter((x) => x !== id) : [...s[modo], id],
    }));

  const limpar = () => {
    setSel((s) => ({ ...s, [modo]: [] }));
    setVazoes({});
    setCopiado(false);
  };

  const drogasSel = lista.filter((d) => selecionados.includes(d.id));

  const resumo = () => {
    const linhas = [`Peso: ${fmt(p, 1)} kg — ${modo === "sedacao" ? "Sedação contínua" : "Sequência rápida"}`];
    drogasSel.forEach((d) => {
      if (modo === "sedacao") {
        const i = d.infusao;
        const a = i.mlPorHora(i.min, p);
        const b = i.mlPorHora(i.max, p);
        linhas.push(`${d.nome} (${i.concentracao}): ${fmt(i.min)}–${fmt(i.max)} ${i.unidade} = ${fmt(a)}–${fmt(b)} mL/h`);
      } else {
        const s = d.sri;
        const um = s.unidadeMassa || "mg";
        const m1 = s.min * p;
        const m2 = s.max * p;
        const v1 = s.mgParaMl(m1);
        const v2 = s.mgParaMl(m2);
        const massa = s.min === s.max ? `${fmt(m1, 1)} ${um}` : `${fmt(m1, 1)}–${fmt(m2, 1)} ${um}`;
        const vol = s.min === s.max ? `${fmt(v1)} mL` : `${fmt(v1)}–${fmt(v2)} mL`;
        linhas.push(`${d.nome} (${s.dose}): ${massa} → ${vol}`);
      }
    });
    return linhas.join("\n");
  };

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(resumo());
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      setCopiado(false);
    }
  };

  useEffect(() => setCopiado(false), [modo, peso, selecionados.length]);

  return (
    <div className="min-h-screen bg-white text-slate-900" style={{ fontFamily: "Lato, system-ui, sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Lato:wght@300;400;700;900&display=swap');
        .num { font-variant-numeric: tabular-nums; }
        @media print { .no-print { display: none !important } article { break-inside: avoid } }
        @media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important } }`}</style>

      {/* Cabeçalho */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <h1 className="text-lg font-black tracking-tight sm:text-xl">Doses à beira-leito</h1>
              <p className="text-xs text-slate-500 sm:text-sm">Sedação contínua, sequência rápida e vasopressor</p>
            </div>
            <span className="hidden sm:inline text-[11px] uppercase tracking-widest text-slate-400">UTI</span>
          </div>

          {/* Modo */}
          <div className="mt-4 inline-flex w-full max-w-lg rounded-xl bg-slate-100 p-1 no-print sm:mt-5 sm:w-auto">
            {[
              ["sedacao", "Sedação contínua"],
              ["sri", "Sequência rápida"],
              ["nora", "Noradrenalina"],
            ].map(([k, rot]) => (
              <button
                key={k}
                onClick={() => setModo(k)}
                className={`flex-1 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-bold transition sm:flex-none sm:px-4 sm:py-2 ${
                  modo === k ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {rot}
              </button>
            ))}
          </div>

          {/* Peso */}
          <div className="mt-4 flex flex-wrap items-center gap-2 sm:mt-5 sm:gap-3">
            <label htmlFor="peso" className="text-sm font-bold text-slate-700">
              Peso do paciente
            </label>
            <div className="flex items-center rounded-xl border-2 border-slate-200 focus-within:border-slate-900 transition">
              <input
                id="peso"
                inputMode="decimal"
                value={peso}
                onChange={(e) => setPeso(e.target.value)}
                placeholder="70"
                className="num w-24 bg-transparent px-3 py-2 text-lg font-bold outline-none"
              />
              <span className="pr-3 text-sm text-slate-400">kg</span>
            </div>
            <div className="flex gap-1.5 no-print">
              {[50, 60, 70, 80, 90].map((v) => (
                <button
                  key={v}
                  onClick={() => setPeso(String(v))}
                  className="num min-w-11 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-slate-900 hover:text-slate-900 active:bg-slate-100"
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {modo === "nora" ? (
          <PainelNoradrenalina peso={p} pesoOk={pesoOk} />
        ) : (
        <>
        {/* Seleção de fármacos */}
        <section className="no-print">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">Selecione os fármacos</h2>
            {selecionados.length > 0 && (
              <button onClick={limpar} className="text-xs font-bold text-slate-400 hover:text-slate-900">
                Limpar seleção
              </button>
            )}
          </div>

          {Object.entries(CLASSES).map(([ck, c]) => {
            const grupo = lista.filter((d) => d.classe === ck);
            if (!grupo.length) return null;
            return (
              <div key={ck} className="mt-4">
                <div className="mb-2 flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.cor }} />
                  <span className="text-xs font-bold uppercase tracking-wider" style={{ color: c.cor }}>
                    {c.nome}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {grupo.map((d) => {
                    const ativo = selecionados.includes(d.id);
                    return (
                      <button
                        key={d.id}
                        onClick={() => alternar(d.id)}
                        aria-pressed={ativo}
                        className="min-h-11 rounded-xl border-2 px-3.5 py-2.5 text-sm font-bold transition active:scale-[0.98]"
                        style={{
                          borderColor: ativo ? c.cor : "#E2E8F0",
                          background: ativo ? c.cor : "#fff",
                          color: ativo ? "#fff" : "#334155",
                        }}
                      >
                        {d.nome}
                        {d.apelido && <span className="ml-1.5 font-normal opacity-70">({d.apelido})</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </section>

        {/* Painel */}
        <section className="mt-8">
          {!pesoOk ? (
            <Aviso texto="Informe o peso do paciente para calcular as doses." />
          ) : drogasSel.length === 0 ? (
            <Aviso texto="Escolha um ou mais fármacos acima para montar o painel." />
          ) : (
            <>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                  Painel de análise · <span className="num text-slate-900">{fmt(p, 1)} kg</span>
                </h2>
                <div className="flex gap-2 no-print">
                  <button
                    onClick={copiar}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:border-slate-900 hover:text-slate-900"
                  >
                    {copiado ? "Copiado" : "Copiar resumo"}
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:border-slate-900 hover:text-slate-900"
                  >
                    Imprimir
                  </button>
                </div>
              </div>

              <div className="grid gap-4 xl:grid-cols-2">
                {drogasSel.map((d) =>
                  modo === "sedacao" ? (
                    <CardInfusao
                      key={d.id}
                      droga={d}
                      peso={p}
                      vazao={vazoes[d.id] ?? ""}
                      setVazao={(v) => setVazoes((s) => ({ ...s, [d.id]: v }))}
                    />
                  ) : (
                    <CardSRI key={d.id} droga={d} peso={p} />
                  )
                )}
              </div>
            </>
          )}
        </section>
        </>
        )}

        <footer className="mt-10 border-t border-slate-200 pt-5">
          <p className="text-sm font-bold text-slate-700">
            Programa de Residência Médica em Medicina Intensiva
          </p>
          <p className="text-sm text-slate-500">
            Desenvolvido para uso nas UTIs do Hospital Universitário São Francisco de Paula
          </p>
        </footer>

        <p className="mt-5 text-xs leading-relaxed text-slate-400">
          Ferramenta de apoio. Os valores seguem as apresentações e diluições padronizadas cadastradas — confira a
          concentração real da bolsa/seringa em uso antes de aplicar. A dose final é uma decisão clínica, ajustada à
          resposta do paciente, à função orgânica e às metas de sedação e analgesia.
        </p>
      </main>
    </div>
  );
}

function Aviso({ texto }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-slate-200 px-5 py-10 text-center text-sm text-slate-400">
      {texto}
    </div>
  );
}

/* --------------------------- Sedação contínua --------------------------- */

function CardInfusao({ droga, peso, vazao, setVazao }) {
  const c = CLASSES[droga.classe];
  const i = droga.infusao;

  const mlMin = i.mlPorHora(i.min, peso);
  const mlMax = i.mlPorHora(i.max, peso);

  const v = parseFloat(String(vazao).replace(",", "."));
  const temVazao = isFinite(v) && v >= 0 && vazao !== "";
  const doseAtual = temVazao ? i.doseDeMl(v, peso) : null;

  let status = null;
  if (temVazao) {
    if (v < mlMin) status = { rot: "Abaixo da faixa", cor: "#2563EB", fundo: "#EFF6FF" };
    else if (v > mlMax) status = { rot: "Acima da faixa", cor: "#DC2626", fundo: "#FEF2F2" };
    else status = { rot: "Dentro da faixa", cor: "#059669", fundo: "#ECFDF5" };
  }

  // posição na régua (0–100), com margem de 25% de cada lado
  const span = mlMax - mlMin || mlMax || 1;
  const esq = mlMin - span * 0.5;
  const dir = mlMax + span * 0.5;
  const pos = temVazao ? Math.min(100, Math.max(0, ((v - esq) / (dir - esq)) * 100)) : null;
  const faixaIni = ((mlMin - esq) / (dir - esq)) * 100;
  const faixaFim = ((mlMax - esq) / (dir - esq)) * 100;

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200">
      <div className="flex items-center gap-3 px-5 py-3" style={{ background: c.claro }}>
        <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.cor }} />
        <h3 className="text-base font-black" style={{ color: c.cor }}>
          {droga.nome}
          {droga.apelido && <span className="ml-1.5 text-sm font-normal opacity-70">({droga.apelido})</span>}
        </h3>
        <span className="num ml-auto text-xs font-bold text-slate-500">{i.concentracao}</span>
      </div>

      <div className="px-5 py-4">
        <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
          <Linha rot="Apresentação" val={droga.apresentacao} />
          <Linha rot="Diluição padrão" val={i.diluicao} />
        </dl>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Caixa rotulo="Faixa de dose">
            <span className="num text-lg font-black">
              {fmt(i.min)} – {fmt(i.max)}
            </span>{" "}
            <span className="text-sm text-slate-500">{i.unidade}</span>
          </Caixa>
          <Caixa rotulo="Vazão correspondente" destaque={c.cor}>
            <span className="num text-lg font-black" style={{ color: c.cor }}>
              {fmt(mlMin)} – {fmt(mlMax)}
            </span>{" "}
            <span className="text-sm text-slate-500">mL/h</span>
          </Caixa>
        </div>

        {/* Verificação da vazão em curso */}
        <div className="mt-5 rounded-xl border border-slate-200 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-sm font-bold text-slate-700">Vazão em curso na bomba</label>
            <div className="flex items-center rounded-lg border-2 border-slate-200 focus-within:border-slate-900 transition">
              <input
                inputMode="decimal"
                value={vazao}
                onChange={(e) => setVazao(e.target.value)}
                placeholder="—"
                className="num w-20 bg-transparent px-2.5 py-1.5 font-bold outline-none"
              />
              <span className="pr-2.5 text-xs text-slate-400">mL/h</span>
            </div>
            {status && (
              <span
                className="rounded-full px-3 py-1 text-xs font-black"
                style={{ background: status.fundo, color: status.cor }}
              >
                {status.rot}
              </span>
            )}
          </div>

          {/* Régua de faixa terapêutica */}
          <div className="mt-4">
            <div className="relative h-2.5 w-full rounded-full bg-slate-100">
              <div
                className="absolute h-2.5 rounded-full"
                style={{ left: `${faixaIni}%`, width: `${faixaFim - faixaIni}%`, background: c.cor, opacity: 0.35 }}
              />
              {temVazao && (
                <div
                  className="absolute -top-1 h-4.5 w-1 rounded-full"
                  style={{ left: `calc(${pos}% - 2px)`, height: "18px", background: status.cor }}
                />
              )}
            </div>
            <div className="num mt-1.5 flex justify-between text-[11px] font-bold text-slate-400">
              <span>{fmt(mlMin)} mL/h</span>
              <span>{fmt(mlMax)} mL/h</span>
            </div>
          </div>

          {temVazao && (
            <p className="num mt-3 text-sm text-slate-600">
              Em {fmt(v)} mL/h, o paciente recebe{" "}
              <strong className="font-black text-slate-900">
                {fmt(doseAtual, i.unidade === "mcg/h" ? 0 : 3)} {i.unidade}
              </strong>
              .
            </p>
          )}
        </div>

        <p className="mt-3 text-xs text-slate-400">Referência do material: {i.dica}</p>
      </div>
    </article>
  );
}

/* ------------------------------ SRI ------------------------------ */

function CardSRI({ droga, peso }) {
  const c = CLASSES[droga.classe];
  const s = droga.sri;
  const um = s.unidadeMassa || "mg";

  const m1 = s.min * peso;
  const m2 = s.max * peso;
  const v1 = s.mgParaMl(m1);
  const v2 = s.mgParaMl(m2);
  const faixa = s.min !== s.max;

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200">
      <div className="flex items-center gap-3 px-5 py-3" style={{ background: c.claro }}>
        <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.cor }} />
        <h3 className="text-base font-black" style={{ color: c.cor }}>
          {droga.nome}
          {droga.apelido && <span className="ml-1.5 text-sm font-normal opacity-70">({droga.apelido})</span>}
        </h3>
        <span className="num ml-auto text-xs font-bold text-slate-500">{s.dose}</span>
      </div>

      <div className="px-5 py-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Caixa rotulo="Dose para este paciente">
            <span className="num text-lg font-black">
              {faixa ? `${fmt(m1, 1)} – ${fmt(m2, 1)}` : fmt(m1, 1)}
            </span>{" "}
            <span className="text-sm text-slate-500">{um}</span>
          </Caixa>
          <Caixa rotulo="Volume a aspirar" destaque={c.cor}>
            <span className="num text-lg font-black" style={{ color: c.cor }}>
              {faixa ? `${fmt(v1)} – ${fmt(v2)}` : fmt(v1)}
            </span>{" "}
            <span className="text-sm text-slate-500">mL</span>
          </Caixa>
        </div>

        <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
          <Linha rot="Apresentação" val={droga.apresentacao} />
          <Linha rot="Preparo" val={s.preparo} />
        </dl>

        <p className="mt-3 text-xs text-slate-400">Referência do material: {s.dica}</p>
      </div>
    </article>
  );
}

/* -------------------------- Noradrenalina -------------------------- */

function PainelNoradrenalina({ peso, pesoOk }) {
  const cor = "#BE123C";
  const claro = "#FFF1F3";
  const [ml, setMl] = useState("");

  if (!pesoOk) return <Aviso texto="Informe o peso do paciente para converter a vazão em mcg/kg/min." />;

  const v = parseFloat(String(ml).replace(",", "."));
  const temV = isFinite(v) && v >= 0 && ml !== "";
  const dose = temV ? NORA.doseDeMl(v, peso) : null;
  const mlAlerta = NORA.mlDeDose(NORA.alerta, peso);
  const acima = temV && dose >= NORA.alerta;
  const pos = temV ? Math.min(100, (dose / NORA.escalaMax) * 100) : null;
  const posAlerta = (NORA.alerta / NORA.escalaMax) * 100;

  return (
    <section>
      <article className="overflow-hidden rounded-2xl border border-slate-200">
        <div className="flex items-center gap-3 px-5 py-3" style={{ background: claro }}>
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: cor }} />
          <h3 className="text-base font-black" style={{ color: cor }}>
            Noradrenalina
          </h3>
          <span className="num ml-auto text-xs font-bold text-slate-500">{NORA.concentracao} mcg/mL</span>
        </div>

        <div className="px-5 py-4">
          <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            <Linha rot="Apresentação" val={NORA.apresentacao} />
            <Linha rot="Diluição padrão" val={NORA.diluicao} />
          </dl>

          <div className="mt-4 rounded-xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-sm font-bold text-slate-700">Vazão em curso na bomba</label>
              <div className="flex items-center rounded-lg border-2 border-slate-200 focus-within:border-slate-900 transition">
                <input
                  inputMode="decimal"
                  value={ml}
                  onChange={(e) => setMl(e.target.value)}
                  placeholder="—"
                  className="num w-24 bg-transparent px-2.5 py-1.5 text-lg font-bold outline-none"
                />
                <span className="pr-2.5 text-xs text-slate-400">mL/h</span>
              </div>
              {temV && (
                <div className="num rounded-xl px-4 py-2" style={{ background: claro }}>
                  <span className="text-xl font-black" style={{ color: cor }}>
                    {fmt(dose, 3)}
                  </span>{" "}
                  <span className="text-sm font-bold text-slate-500">mcg/kg/min</span>
                </div>
              )}
            </div>

            {/* Escala com o limiar de 0,5 mcg/kg/min */}
            <div className="mt-5">
              <div className="relative h-2.5 w-full rounded-full bg-slate-100">
                <div
                  className="absolute h-2.5 rounded-l-full"
                  style={{ width: `${posAlerta}%`, background: cor, opacity: 0.2 }}
                />
                <div className="absolute top-0 h-2.5 w-0.5 bg-slate-900" style={{ left: `${posAlerta}%` }} />
                {temV && (
                  <div
                    className="absolute -top-1 w-1 rounded-full"
                    style={{ left: `calc(${pos}% - 2px)`, height: "18px", background: cor }}
                  />
                )}
              </div>
              <div className="num mt-1.5 flex justify-between text-[11px] font-bold text-slate-400">
                <span>0</span>
                <span className="text-slate-900">0,5 mcg/kg/min</span>
                <span>{fmt(NORA.escalaMax, 1)}</span>
              </div>
            </div>

            {acima && (
              <div
                className="mt-4 rounded-xl px-4 py-3 text-sm font-bold"
                style={{ background: claro, color: cor }}
              >
                Dose ≥ 0,5 mcg/kg/min — considerar associar vasopressina.
              </div>
            )}

            <p className="num mt-3 text-sm text-slate-600">
              Para este paciente, 0,5 mcg/kg/min corresponde a{" "}
              <strong className="font-black text-slate-900">{fmt(mlAlerta)} mL/h</strong>.
            </p>
          </div>

          {/* Tabela de equivalência */}
          <div className="mt-5">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Equivalência para {fmt(peso, 1)} kg
            </h4>
            <div className="mt-2 overflow-hidden rounded-xl border border-slate-200">
              <table className="num w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-400">
                    <th className="px-4 py-2 text-left font-bold">Dose (mcg/kg/min)</th>
                    <th className="px-4 py-2 text-right font-bold">Vazão (mL/h)</th>
                  </tr>
                </thead>
                <tbody>
                  {NORA.marcos.map((d) => {
                    const limiar = d === NORA.alerta;
                    return (
                      <tr
                        key={d}
                        className="border-t border-slate-100"
                        style={limiar ? { background: claro } : undefined}
                      >
                        <td className="px-4 py-2 font-bold" style={limiar ? { color: cor } : undefined}>
                          {fmt(d, 2)}
                          {limiar && <span className="ml-2 text-[11px] font-black">considerar vasopressina</span>}
                        </td>
                        <td
                          className="px-4 py-2 text-right font-black"
                          style={limiar ? { color: cor } : undefined}
                        >
                          {fmt(NORA.mlDeDose(d, peso))}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </article>
    </section>
  );
}

/* ---------------------------- Auxiliares ---------------------------- */

function Linha({ rot, val }) {
  return (
    <div>
      <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{rot}</dt>
      <dd className="text-slate-700">{val}</dd>
    </div>
  );
}

function Caixa({ rotulo, children, destaque }) {
  return (
    <div className="rounded-xl bg-slate-50 px-4 py-3" style={destaque ? { boxShadow: `inset 0 0 0 1px ${destaque}22` } : undefined}>
      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{rotulo}</div>
      <div className="mt-0.5">{children}</div>
    </div>
  );
}
