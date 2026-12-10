import type { Metadata } from "next";
import { empresa } from "@/config/empresa";
import { faqGeral } from "@/content/geral";
import { meta, schemaFaq, schemaPagina } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { CabecaSecao, ListaFaq, ChamadaFinal } from "@/components/ui/Blocos";
import { AberturaLocal, GradeServicos, Etapas, Compromissos, Cidades } from "@/components/ui/Secoes";

const descricao =
  "Encanador em Curitiba e região, 24 horas: vazamentos, reparos hidráulicos, desentupimento, caixa de gordura e hidrojateamento. Preço combinado antes do serviço.";

export const metadata: Metadata = meta({
  titulo: `Encanador em Curitiba 24 horas | ${empresa.nome}`,
  descricao,
  caminho: "/",
  semSufixo: true,
});

export default function Inicio() {
  return (
    <>
      <JsonLd data={[schemaPagina(`${empresa.nome} · Encanador em Curitiba`, "/", descricao), schemaFaq(faqGeral)]} />

      <AberturaLocal
        cidade={empresa.cidadePrincipal.nome}
        texto="Vazamento, cano estourado, torneira pingando ou entupimento. A Máxima acha a causa, passa o preço antes e só vai embora com a água correndo no lugar certo."
      />
      <GradeServicos />
      <Etapas />
      <Compromissos />
      <Cidades atual={empresa.cidadePrincipal.nome} />

      <section aria-labelledby="titulo-faq" className="py-20 md:py-28">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <CabecaSecao rotulo="Perguntas frequentes" id="titulo-faq" titulo="Antes de chamar" className="lg:col-span-4" />
          <div className="lg:col-span-8">
            <ListaFaq perguntas={faqGeral} />
          </div>
        </div>
      </section>

      <ChamadaFinal />
    </>
  );
}
