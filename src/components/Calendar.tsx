"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Evento } from "@/lib/data";

const MESES = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
const DIAS_LONGOS = ["Domingo","Segunda-feira","Terça-feira","Quarta-feira","Quinta-feira","Sexta-feira","Sábado"];
const DIAS = ["DOM","SEG","TER","QUA","QUI","SEX","SÁB"];
const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// Layout inspirado na referência: painel lateral com o dia selecionado + grade do mês.
export default function Calendar({ eventos }: { eventos: Evento[] }) {
  const [hoje] = useState(() => new Date());
  const [ano, setAno] = useState(hoje.getFullYear());
  const [mes, setMes] = useState(hoje.getMonth());
  const [sel, setSel] = useState(iso(hoje));

  // 6 semanas completas, com dias do mês anterior/seguinte esmaecidos
  const inicio = new Date(ano, mes, 1 - new Date(ano, mes, 1).getDay());
  const dias = Array.from({ length: 42 }, (_, k) => new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + k));
  const linhas = dias[35].getMonth() === mes ? 6 : 5;

  const comEvento = new Set(eventos.map((e) => e.data));
  const selData = new Date(sel + "T12:00:00");
  const doDia = eventos.filter((e) => e.data === sel);
  const hojeIso = iso(hoje);

  const ir = (m: number, a = ano) => {
    const d = new Date(a, m, 1);
    setAno(d.getFullYear());
    setMes(d.getMonth());
  };

  return (
    <div className="flex h-full flex-col sm:flex-row">
      {/* Painel do dia */}
      <div className="flex shrink-0 flex-col bg-brand p-4 text-white sm:w-[30%] sm:min-w-[150px]">
        <p className="text-6xl font-bold leading-none">{selData.getDate()}</p>
        <p className="mt-1 text-base font-medium">{DIAS_LONGOS[selData.getDay()]}</p>
        <p className="text-sm text-white/70">{MESES[selData.getMonth()]} de {selData.getFullYear()}</p>

        <div className="mt-3 border-t border-white/25 pt-3">
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-white/70">Eventos do dia</p>
          {doDia.length ? (
            <ul className="space-y-1 text-xs">
              {doDia.map((e) => (
                <li key={e.id} className="flex gap-2"><span>•</span><span className="font-medium">{e.titulo}</span></li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-white/70">Sem eventos nessa data</p>
          )}
        </div>
      </div>

      {/* Grade do mês */}
      <div className="flex flex-1 flex-col p-3">
        <div className="flex items-center justify-between">
          <div className="flex gap-1">
            <button aria-label="Mês anterior" onClick={() => ir(mes - 1)} className="press rounded-full p-1 text-neutral-500 hover:bg-brand-soft hover:text-brand"><ChevronLeft size={16} /></button>
            <button aria-label="Próximo mês" onClick={() => ir(mes + 1)} className="press rounded-full p-1 text-neutral-500 hover:bg-brand-soft hover:text-brand"><ChevronRight size={16} /></button>
          </div>
          <h2 className="text-base font-semibold text-neutral-300">
            <span className="text-ink">{MESES[mes]}</span> {ano}
          </h2>
        </div>

        {/* Faixa de meses */}
        <div className="mt-1.5 flex justify-between border-b border-neutral-200 pb-1 text-[10px] text-neutral-400">
          {MESES.map((m, k) => (
            <button key={m} onClick={() => ir(k)} className={k === mes ? "font-bold text-ink" : "hover:text-brand"}>{m.slice(0, 3)}</button>
          ))}
        </div>

        <div className="mt-1.5 grid grid-cols-7 text-center text-[10px] font-bold text-neutral-600">
          {DIAS.map((d) => <span key={d} className="py-0.5">{d}</span>)}
        </div>

        <div className="grid flex-1 grid-cols-7 place-items-center text-xs" style={{ gridTemplateRows: `repeat(${linhas}, minmax(1.9rem, 1fr))` }}>
          {dias.slice(0, linhas * 7).map((d) => {
            const k = iso(d);
            const fora = d.getMonth() !== mes;
            const ehHoje = k === hojeIso;
            const ativo = k === sel;
            return (
              <button
                key={k}
                onClick={() => { setSel(k); if (fora) ir(d.getMonth(), d.getFullYear()); }}
                className={`press relative flex h-7 w-7 items-center justify-center rounded-full
                  ${ehHoje ? "bg-brand font-semibold text-white" : ativo ? "ring-2 ring-brand text-brand font-semibold" : fora ? "text-neutral-300 hover:bg-neutral-100" : "text-neutral-700 hover:bg-brand-soft"}`}
              >
                {d.getDate()}
                {comEvento.has(k) && <span className={`absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full ${ehHoje ? "bg-white" : "bg-brand"}`} />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
