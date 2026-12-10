import { empresa } from "@/config/empresa";

/**
 * Páginas "Encanador em <cidade>" (SEO local). Curitiba fica na home, que já é a página de Curitiba.
 * Só fatos confirmados: a cidade está na área de atendimento, o atendimento é no local, 24h.
 * Sem bairros, tempos de chegada ou endereços inventados.
 */
export type Cidade = { slug: string; nome: string };

const slugDe = (nome: string) =>
  nome
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export const cidades: Cidade[] = empresa.cidadesAtendidas
  .filter((c) => c !== empresa.cidadePrincipal.nome)
  .map((nome) => ({ slug: slugDe(nome), nome }));

export function getCidade(slug: string) {
  return cidades.find((c) => c.slug === slug);
}

/** Caminho da página da cidade (Curitiba aponta para a home). */
export function caminhoCidade(nome: string) {
  return nome === empresa.cidadePrincipal.nome ? "/" : `/encanador/${slugDe(nome)}`;
}

export function faqCidade(nome: string) {
  return [
    {
      pergunta: `Vocês atendem em ${nome} de madrugada e no fim de semana?`,
      resposta: `Sim. ${nome} está na área de atendimento da ${empresa.nome}, que funciona 24 horas, todos os dias, inclusive feriados.`,
    },
    {
      pergunta: `Como peço um encanador em ${nome}?`,
      resposta:
        "Pelo WhatsApp ou por ligação. Conte o que está acontecendo e, se puder, mande foto ou vídeo. O técnico vai até o endereço.",
    },
    {
      pergunta: "Quanto custa?",
      resposta:
        "Depende do problema. O técnico avalia no local e passa o valor antes de começar. Você aprova ou não; sem aprovação, nada começa.",
    },
    {
      pergunta: `Atendem condomínios e empresas em ${nome}?`,
      resposta: "Sim. Casas, apartamentos, condomínios, lojas, restaurantes e empresas.",
    },
  ];
}
