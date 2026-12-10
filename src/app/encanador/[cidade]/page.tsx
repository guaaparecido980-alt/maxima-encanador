import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { empresa } from "@/config/empresa";
import { cidades, getCidade, faqCidade } from "@/content/cidades";
import { meta, schemaBreadcrumb, schemaFaq, schemaPagina } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { CabecaSecao, ListaFaq, ChamadaFinal, Migalhas } from "@/components/ui/Blocos";
import { AberturaLocal, GradeServicos, Etapas, Compromissos, Cidades } from "@/components/ui/Secoes";

export const dynamicParams = false;

export function generateStaticParams() {
  return cidades.map((c) => ({ cidade: c.slug }));
}

const descricaoDe = (nome: string) =>
  `Encanador em ${nome}${empresa.atende24h ? " 24 horas" : ""}: vazamentos, reparos hidráulicos, desentupimento e caixa de gordura. Preço passado antes do serviço.`;

export async function generateMetadata({ params }: PageProps<"/encanador/[cidade]">): Promise<Metadata> {
  const { cidade } = await params;
  const c = getCidade(cidade);
  if (!c) return {};
  return meta({
    titulo: `Encanador em ${c.nome}${empresa.atende24h ? " 24 horas" : ""}`,
    descricao: descricaoDe(c.nome),
    caminho: `/encanador/${c.slug}`,
  });
}

export default async function PaginaCidade({ params }: PageProps<"/encanador/[cidade]">) {
  const { cidade } = await params;
  const c = getCidade(cidade);
  if (!c) notFound();

  const caminho = `/encanador/${c.slug}`;
  const migalhas = [
    { nome: "Início", caminho: "/" },
    { nome: "Onde atendemos", caminho: "/area-de-atendimento" },
    { nome: c.nome, caminho },
  ];
  const faq = faqCidade(c.nome);

  return (
    <>
      <JsonLd data={[schemaPagina(`Encanador em ${c.nome}`, caminho, descricaoDe(c.nome)), schemaBreadcrumb(migalhas), schemaFaq(faq)]} />

      <AberturaLocal
        cidade={c.nome}
        texto={`A ${empresa.nome} atende em ${c.nome}: vazamento, cano estourado, torneira pingando, entupimento e caixa de gordura. O técnico vai até o endereço, acha a causa e passa o preço antes de começar.`}
      />
      <div className="wrap -mt-px border-t border-linha py-4">
        <Migalhas itens={migalhas} />
      </div>
      <GradeServicos cidade={c.nome} />
      <Etapas />
      <Compromissos />
      <Cidades atual={c.nome} />

      <section aria-labelledby="titulo-faq" className="py-20 md:py-28">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <CabecaSecao rotulo="Perguntas frequentes" id="titulo-faq" titulo={`Encanador em ${c.nome}: dúvidas`} className="lg:col-span-4" />
          <div className="lg:col-span-8">
            <ListaFaq perguntas={faq} />
          </div>
        </div>
      </section>

      <ChamadaFinal titulo={`Água fora do lugar em ${c.nome}? Chama a Máxima.`} />
    </>
  );
}
