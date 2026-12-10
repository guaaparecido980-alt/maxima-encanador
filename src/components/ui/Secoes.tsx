import Link from "next/link";
import { empresa, linkTelefone, linkWhatsApp, telefoneFormatado } from "@/config/empresa";
import { servicos } from "@/content/servicos";
import { etapasAtendimento } from "@/content/geral";
import { caminhoCidade } from "@/content/cidades";
import { BotaoWhats, BotaoLigar, Seta, IconeFone, IconeWhats } from "@/components/ui/Botoes";
import { CabecaSecao } from "@/components/ui/Blocos";
import { IconeServico } from "@/components/ilustracoes/Icones";

/**
 * Seções da home e das páginas de cidade.
 * Visual de empresa de serviço: fundo claro, fatos curtos, telefone sempre à vista.
 */

export function Check({ className = "" }: { className?: string }) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="10" cy="10" r="10" fill="currentColor" opacity=".14" />
      <path d="M6 10.4l2.6 2.6L14.2 7.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Fatos confirmados que aparecem logo abaixo dos botões da abertura. */
function fatos() {
  return [
    empresa.atende24h ? "Atende de dia, de noite, fins de semana e feriados" : null,
    "Preço passado antes do serviço começar",
    "Garantia combinada por escrito no orçamento",
    "Quebra de piso ou parede só com a sua autorização",
  ].filter((f): f is string => Boolean(f));
}

export function AberturaLocal({ cidade, texto }: { cidade: string; texto: string }) {
  const tel = linkTelefone();
  const wa = linkWhatsApp();
  return (
    <section aria-labelledby="titulo-pagina" className="border-b border-linha bg-osso">
      <div className="wrap grid gap-10 pb-14 pt-28 md:pt-32 lg:grid-cols-12 lg:gap-14 lg:pb-20">
        <div className="lg:col-span-7">
          <p className="rotulo entra" style={{ ["--d" as string]: "0.05s" }}>
            {empresa.atende24h ? "Atendimento 24 horas" : "Atendimento"} em {cidade}
            {cidade === empresa.cidadePrincipal.nome ? " e região" : ""}
          </p>
          <h1 id="titulo-pagina" className="display entra mt-5 text-[clamp(2.5rem,6vw,4.6rem)]" style={{ ["--d" as string]: "0.12s" }}>
            Encanador em {cidade}
            {empresa.atende24h ? " 24 horas" : ""}
          </h1>
          <p className="lead entra mt-6 max-w-xl text-musgo" style={{ ["--d" as string]: "0.25s" }}>
            {texto}
          </p>
          <div className="entra mt-8 flex flex-col gap-3 xs:flex-row xs:flex-wrap" style={{ ["--d" as string]: "0.35s" }}>
            <BotaoWhats local="hero" />
            <BotaoLigar local="hero" className="text-tinta" />
          </div>
          <ul className="entra mt-9 grid gap-3 sm:grid-cols-2" style={{ ["--d" as string]: "0.45s" }}>
            {fatos().map((f) => (
              <li key={f} className="flex items-start gap-3 text-[0.98rem] leading-snug">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-patina" />
                {f}
              </li>
            ))}
          </ul>
        </div>

        {(tel || wa) && (
          <aside
            aria-label="Contato direto"
            className="entra hidden self-start rounded-[1.25rem] bg-patina-escura p-7 text-osso shadow-[0_30px_60px_-30px_rgb(16_32_28/0.55)] sm:p-9 md:block lg:col-span-5"
            style={{ ["--d" as string]: "0.3s" }}
          >
            <p className="text-lg font-semibold">Precisa de um encanador agora?</p>
            <p className="mt-1 text-nevoa">Ligue ou chame no WhatsApp. {empresa.horario ? `${empresa.horario}.` : ""}</p>
            {tel && (
              <a
                href={tel}
                data-evento="telefone_click"
                data-local="cartao-hero"
                className="mt-6 flex items-center gap-3 whitespace-nowrap font-display text-[clamp(1.6rem,2.9vw,2.5rem)] font-extrabold leading-none tracking-[-0.02em] text-osso"
              >
                <IconeFone className="h-7 w-7 text-cobre-claro" />
                {telefoneFormatado(empresa.telefone)}
              </a>
            )}
            {wa && (
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                data-evento="whatsapp_click"
                data-local="cartao-hero"
                className="btn btn-claro mt-6 w-full"
              >
                <IconeWhats /> Chamar no WhatsApp
              </a>
            )}
            <p className="mt-6 border-t border-linha-escura pt-5 text-[0.95rem] text-nevoa">
              Se puder, mande uma foto ou um vídeo do problema pelo WhatsApp. Ajuda o técnico a entender a situação antes de ir.
            </p>
          </aside>
        )}
      </div>
    </section>
  );
}

export function GradeServicos({ cidade }: { cidade?: string }) {
  return (
    <section aria-labelledby="titulo-servicos" className="py-20 md:py-28">
      <div className="wrap">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <CabecaSecao
            rotulo="Serviços"
            id="titulo-servicos"
            titulo={cidade ? `O que a Máxima resolve em ${cidade}` : "O que a Máxima resolve"}
            className="max-w-2xl"
          />
          <Link href="/servicos" className="link-seta inline-flex items-center gap-3 font-semibold text-cobre-escuro">
            Ver todos os serviços <Seta />
          </Link>
        </div>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {servicos.map((s) => (
            <li key={s.slug}>
              <Link
                href={`/servicos/${s.slug}`}
                className="group flex h-full flex-col rounded-[1.1rem] border border-linha bg-osso p-7 transition-[border-color,box-shadow] duration-300 hover:border-cobre hover:shadow-[0_20px_40px_-28px_rgb(16_32_28/0.5)]"
              >
                <IconeServico icone={s.icone} className="h-11 w-11 text-cobre" />
                <h3 className="h3 mt-6 text-tinta">{s.nome}</h3>
                <p className="mt-2 text-musgo">{s.resumo}</p>
                <span className="mt-auto inline-flex items-center gap-2 pt-6 font-semibold text-cobre-escuro">
                  Ver serviço <Seta className="transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </Link>
            </li>
          ))}
          <li>
            <div className="flex h-full flex-col rounded-[1.1rem] bg-creme p-7 ring-1 ring-linha">
              <h3 className="h3 text-tinta">Não achou o seu problema na lista?</h3>
              <p className="mt-2 text-musgo">Mande uma foto pelo WhatsApp e explique o que está acontecendo.</p>
              <BotaoWhats
                local="grade-servicos"
                rotulo="Mandar foto no WhatsApp"
                mensagem="Olá! Vou mandar uma foto do problema para vocês avaliarem."
                className="mt-auto self-start"
              />
            </div>
          </li>
        </ul>
      </div>
    </section>
  );
}

export function Etapas() {
  return (
    <section aria-labelledby="titulo-como" className="escuro">
      <div className="wrap py-20 md:py-28">
        <CabecaSecao rotulo="Como funciona" id="titulo-como" titulo="Do chamado ao conserto testado" className="max-w-2xl" />
        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {etapasAtendimento.map((e, i) => (
            <li key={e.titulo} className="rounded-[1.1rem] border border-linha-escura p-7">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-cobre-claro font-display font-extrabold text-tinta">{i + 1}</span>
              <h3 className="h3 mt-5">{e.titulo}</h3>
              <p className="mt-2 text-nevoa">{e.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Compromissos() {
  return (
    <section aria-labelledby="titulo-compromissos" className="py-20 md:py-28">
      <div className="wrap grid gap-12 lg:grid-cols-12">
        <CabecaSecao rotulo="Como a Máxima trabalha" id="titulo-compromissos" titulo="Combinado antes, cumprido depois" className="lg:col-span-4">
          <p className="mt-5 max-w-md text-musgo">Regras que valem em qualquer chamado, do registro pingando à rede do condomínio.</p>
        </CabecaSecao>
        <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:col-span-8">
          {empresa.compromissos.map((c) => (
            <li key={c.titulo} className="flex gap-4">
              <Check className="mt-1 h-6 w-6 shrink-0 text-patina" />
              <div>
                <h3 className="h3 text-tinta">{c.titulo}</h3>
                <p className="mt-2 text-musgo">{c.texto}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Cidades({ atual }: { atual?: string }) {
  return (
    <section aria-labelledby="titulo-area" className="border-y border-linha bg-osso py-20 md:py-24">
      <div className="wrap grid gap-10 lg:grid-cols-12">
        <CabecaSecao rotulo="Onde atendemos" id="titulo-area" titulo="Curitiba e região metropolitana" className="lg:col-span-5">
          <p className="mt-5 max-w-md text-musgo">O técnico vai até a sua casa, condomínio ou empresa. Atendimento sempre no local.</p>
        </CabecaSecao>
        <ul className="flex flex-wrap content-start gap-2.5 lg:col-span-7">
          {empresa.cidadesAtendidas.map((c) => (
            <li key={c}>
              {c === atual ? (
                <span aria-current="page" className="inline-flex min-h-12 items-center rounded-[0.85rem] bg-patina-escura px-5 font-semibold text-osso">
                  {c}
                </span>
              ) : (
                <Link
                  href={caminhoCidade(c)}
                  className="inline-flex min-h-12 items-center rounded-[0.85rem] border border-linha bg-creme px-5 font-medium transition-colors hover:border-cobre hover:text-cobre-escuro"
                >
                  Encanador em {c}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
