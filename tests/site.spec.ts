import { test, expect, type Page } from "@playwright/test";
import { servicos } from "../src/content/servicos";

const rotas = [
  "/",
  "/servicos",
  "/sobre",
  "/area-de-atendimento",
  "/contato",
  "/politica-de-privacidade",
  ...servicos.map((s) => `/servicos/${s.slug}`),
  "/encanador/colombo",
  "/encanador/sao-jose-dos-pinhais",
];

function coletarErros(page: Page) {
  const erros: string[] = [];
  page.on("console", (m) => m.type() === "error" && erros.push(m.text()));
  page.on("pageerror", (e) => erros.push(String(e)));
  page.on("response", (r) => {
    if (r.status() >= 400 && new URL(r.url()).origin === new URL(page.url() || r.url()).origin) erros.push(`${r.status()} ${r.url()}`);
  });
  return erros;
}

for (const rota of rotas) {
  test(`carrega sem erro e com SEO básico: ${rota}`, async ({ page }) => {
    const erros = coletarErros(page);
    const resp = await page.goto(rota);
    expect(resp?.status()).toBe(200);

    // Um único H1, title e description presentes, canonical apontando para a rota
    await expect(page.locator("h1")).toHaveCount(1);
    expect((await page.title()).length).toBeGreaterThan(10);
    const desc = await page.locator('meta[name="description"]').getAttribute("content");
    expect(desc && desc.length).toBeGreaterThan(50);
    expect(desc!.length, "description acima de ~160 caracteres é cortada no Google").toBeLessThanOrEqual(160);
    // Imagem de compartilhamento em todas as páginas (WhatsApp/Facebook)
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/opengraph-image\.png$/);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(canonical).toMatch(new RegExp(`${rota === "/" ? "/?$" : rota + "$"}`));
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");

    // JSON-LD válido (parseável) e sem avaliações inventadas
    const blocos = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(blocos.length).toBeGreaterThan(0);
    for (const b of blocos) {
      const json = JSON.parse(b);
      expect(JSON.stringify(json)).not.toMatch(/AggregateRating|"Review"/);
    }

    // Sem rolagem horizontal
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflow).toBe(false);

    // Imagens/SVG com papel de imagem têm nome acessível
    const semNome = await page.locator('svg[role="img"]:not([aria-label])').count();
    expect(semNome).toBe(0);

    await page.waitForTimeout(300);
    expect(erros).toEqual([]);
  });
}

test("títulos e descrições são únicos entre as páginas", async ({ page }) => {
  const titulos = new Set<string>();
  const descricoes = new Set<string>();
  for (const rota of rotas) {
    await page.goto(rota);
    titulos.add(await page.title());
    descricoes.add((await page.locator('meta[name="description"]').getAttribute("content")) ?? "");
  }
  expect(titulos.size).toBe(rotas.length);
  expect(descricoes.size).toBe(rotas.length);
});

test("todos os links internos respondem 200", async ({ page, request }) => {
  const links = new Set<string>();
  for (const rota of rotas) {
    await page.goto(rota);
    const hrefs = await page.locator("a[href^='/']").evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).getAttribute("href")!));
    hrefs.forEach((h) => links.add(h.split("#")[0].split("?")[0] || "/"));
  }
  for (const l of links) {
    const r = await request.get(l);
    expect(r.status(), l).toBe(200);
  }
});

test("rota inexistente devolve 404 com página própria", async ({ page }) => {
  const r = await page.goto("/servicos/nao-existe");
  expect(r?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("não leva a lugar nenhum");
});

test("sitemap, robots, manifest e ícones", async ({ request }) => {
  const sm = await request.get("/sitemap.xml");
  expect(sm.status()).toBe(200);
  const xml = await sm.text();
  for (const rota of rotas.filter((r) => r !== "/")) expect(xml).toContain(rota);
  const rb = await request.get("/robots.txt");
  expect(await rb.text()).toContain("Sitemap:");
  expect((await request.get("/manifest.webmanifest")).status()).toBe(200);
  expect((await request.get("/icon.svg")).status()).toBe(200);
  expect((await request.get("/apple-icon.png")).status()).toBe(200);
  expect((await request.get("/opengraph-image.png")).status()).toBe(200);
});

test("menu do celular abre, navega e fecha com Esc", async ({ page, isMobile }) => {
  test.skip(!isMobile, "só no celular");
  await page.goto("/");
  await page.evaluate(() => window.scrollTo(0, 900)); // com a página rolada (cabeçalho com desfoque)
  const botao = page.getByRole("button", { name: "Abrir menu" });
  await botao.click();
  await expect(page.locator("#menu-movel")).toBeVisible();
  // O menu precisa ocupar a tela de verdade (bug anterior: ficava com 32px de altura)
  const caixa = await page.locator("#menu-movel").boundingBox();
  const alturaTela = page.viewportSize()!.height;
  expect(caixa!.height).toBeGreaterThan(alturaTela * 0.6);
  await expect(page.locator("#menu-movel").getByRole("link", { name: /Contato/ })).toBeInViewport();
  await page.keyboard.press("Escape");
  await expect(page.locator("#menu-movel")).toBeHidden();
  await botao.click();
  await page.locator("#menu-movel").getByRole("link", { name: /Como trabalhamos/ }).click();
  await expect(page).toHaveURL(/\/sobre$/);
  await expect(page.locator("#menu-movel")).toBeHidden();
});

test("barra de contato fixa existe no celular e não cobre o rodapé", async ({ page, isMobile }) => {
  test.skip(!isMobile, "só no celular");
  await page.goto("/");
  const barra = page.getByTestId("barra-contato");
  await expect(barra).toBeVisible();
  const caixa = await barra.boundingBox();
  expect(caixa!.height).toBeGreaterThanOrEqual(56);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const copyright = page.locator("footer").getByText(/©/);
  const c = await copyright.boundingBox();
  const b = await barra.boundingBox();
  expect(c!.y + c!.height).toBeLessThanOrEqual(b!.y + 1);
});

test("FAQ abre e fecha pelo teclado", async ({ page }) => {
  await page.goto("/");
  const primeira = page.locator("details.faq").first();
  await primeira.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(primeira).toHaveAttribute("open", "");
});

test("formulário valida campos e mostra erros acessíveis", async ({ page }) => {
  await page.goto("/contato");
  await page.getByRole("button", { name: /Enviar pelo WhatsApp/ }).click();
  const alerta = page.getByRole("alert").filter({ hasText: "Confira" });
  await expect(alerta).toBeVisible();
  await expect(alerta).toContainText("5 campos");
  await expect(page.locator('[aria-invalid="true"]')).toHaveCount(5);
});

test("formulário completo monta a mensagem e abre o WhatsApp (ou avisa que não enviou)", async ({ page }) => {
  // Captura o link que o formulário abriria, sem sair para a internet
  await page.addInitScript(() => {
    (window as unknown as { __aberto: string[] }).__aberto = [];
    window.open = ((url?: string | URL) => {
      (window as unknown as { __aberto: string[] }).__aberto.push(String(url));
      return null;
    }) as typeof window.open;
  });
  await page.goto("/contato?servico=hidrojateamento");
  await expect(page.locator('select[name="servico"]')).toHaveValue("hidrojateamento");
  await page.locator('input[name="nome"]').fill("Maria Teste");
  await page.locator('input[name="telefone"]').fill("41999998888");
  await expect(page.locator('input[name="telefone"]')).toHaveValue("(41) 99999-8888");
  await page.locator('select[name="cidade"]').selectOption("Pinhais");
  await page.locator('textarea[name="descricao"]').fill("Cano da cozinha entupindo toda semana.");
  await page.waitForTimeout(2600); // tempo mínimo anti-spam
  await page.getByRole("button", { name: /Enviar pelo WhatsApp/ }).click();
  const abertos = await page.evaluate(() => (window as unknown as { __aberto: string[] }).__aberto);
  if (abertos.length) {
    expect(abertos[0]).toMatch(/^https:\/\/wa\.me\/55\d{10,11}\?text=/);
    const texto = decodeURIComponent(abertos[0]);
    for (const trecho of ["Maria Teste", "(41) 99999-8888", "Hidrojateamento", "Pinhais", "Cano da cozinha"]) expect(texto).toContain(trecho);
    await expect(page.getByText("Abrimos o WhatsApp com a sua mensagem.")).toBeVisible();
  } else {
    // WhatsApp ainda não configurado em empresa.ts: o site precisa dizer que NÃO enviou
    await expect(page.getByText("Sua mensagem não foi enviada")).toBeVisible();
  }
});

test("botões de contato nunca usam número inventado", async ({ page }) => {
  for (const rota of ["/", "/contato", `/servicos/${servicos[0].slug}`]) {
    await page.goto(rota);
    const wa = await page.locator("a[href*='wa.me']").evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
    for (const href of wa) expect(href).toMatch(/wa\.me\/55\d{10,11}\?text=/);
  }
});

test("com movimento reduzido todo o conteúdo fica visível", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("/");
  await page.waitForTimeout(800);
  const escondidos = await page.locator("[data-surge], [data-titulo] .palavra > span").evaluateAll((els) =>
    els.filter((e) => Number(getComputedStyle(e).opacity) < 1).length,
  );
  expect(escondidos).toBe(0);
  await ctx.close();
});
