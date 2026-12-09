# CLAUDE.md — Site EV GREEN

Documento de contexto para desenvolvimento. Leia antes de qualquer alteração e atualize ao fechar decisões ou pendências.

## 1. Identificação

- **Projeto:** site institucional da EV GREEN.
- **Cliente:** Ismael.
- **Empresa:** EV GREEN — soluções de recarga para veículos elétricos.
- **Local:** Boa Vista, Roraima, Brasil.
- **Desenvolvedor:** J Finon (não confundir com JG Synapse / Synapse OS, projetos independentes).
- **Repositório:** `jgsynapseatendimento-design/ev-green-website`.

## 2. Contexto e objetivo

Site institucional profissional para apresentar a empresa, os serviços de recarga, as unidades, a tecnologia, o aplicativo e os canais de contato.

**Estado atual do código (dez/2026):** site estático implementado (v1), sem build e sem dependências.

- **Stack:** HTML + CSS + JavaScript puro. Arquivos: `index.html`, `assets/css/styles.css`, `assets/js/main.js`.
- **Fonte:** Archivo (variável, eixos peso e largura), self-host em `assets/fonts/` (sem Google Fonts em runtime).
- **Rodar local:** `python3 -m http.server 8000` na raiz e abrir http://localhost:8000.
- **Imagens:** nenhuma foto real no repo ainda. Espaços reservados marcados com `TODO` no HTML; lista de arquivos esperados em `assets/img/README.md`.
- **Logo:** arquivo enviado pelo desenvolvedor (dez/2026) guardado sem alteração em `assets/brand/logo-evgreen-original.webp` (é o avatar circular, fundo azul). Para o site, o fundo azul foi removido por chave de cor, sem mexer no desenho: `assets/img/logo-evgreen.png` (mestre) e `logo-evgreen-{320,480,640}.webp`. Favicons (`favicon-64.png`, `apple-touch-icon.png`, `icon-512.png`) são o avatar circular original. A logo tem texto branco: **só usar sobre fundo escuro**. Pedir ao cliente a versão vetorial (SVG/PDF) para substituir.
- **Hero:** foto da fachada enviada pelo desenvolvedor (dez/2026), guardada sem alteração em `assets/brand/hero-fachada-original.webp` (2000×1130). No site: `assets/img/hero-{800,1280,2000}.webp` (nitidez leve, sem mudar cor) via `srcset`, e `hero-mobile.webp` (recorte vertical centrado no letreiro) para celular em pé. Enquadramento em `styles.css` (seção hero), dez/2026 a pedido do desenvolvedor: foto **inteira na largura, presa no topo** (céu, bandeira e letreiro visíveis), véu mais leve; se a tela for mais alta que a foto, `hero-blur.webp` (já desfocada) completa embaixo. Celular em pé continua com o recorte do letreiro. Sem parallax, sem ícone de rolagem e sem `backdrop-filter` (deixava o site travando). Uma tentativa de "afastar a câmera" com IA (Canva) foi descartada: o cliente quer a foto real como está. O "letreiro" provisório com a logo foi removido.
- **Imagens ilustrativas (dez/2026):** `sobre-{800,1200,1600}.webp` e `app-ilustracao-{800,1200}.webp` foram geradas por IA (Canva) e aparecem com a etiqueta "Imagem ilustrativa" (a do app **não é a tela real do app**). Cards de unidade com fotos reais enviadas pelo desenvolvedor (dez/2026): originais em `assets/brand/unidade-{cidade-satelite,sao-francisco}-original.webp`, recorte 4:3 em `assets/img/unidade-*.webp` (originais têm baixa resolução, ~550-600px; pedir versões maiores). Galeria (dez/2026): 3 fotos reais enviadas pelo desenvolvedor, na ordem pedida (conector, fachada com BYD, carregador de parede); originais em `assets/brand/galeria-{1,2,3}-original.png`, miniatura recortada 5:4 (`galeria-N-thumb.webp`) e ampliação com a foto inteira (`galeria-N.webp`), só redimensionadas com nitidez leve. Originais são de baixa resolução (~500px); pedir maiores; os recortes anteriores e o carregador gerado por IA foram removidos. Trocar as ilustrativas por fotos/capturas reais quando o cliente enviar.
- **Formulário:** sem backend; valida e abre o WhatsApp com a mensagem preenchida.
- **Otimização técnica (dez/2026)** — SEO, CRO, performance e acessibilidade, sem mudar o visual aprovado:
  - **URL pública atual:** `https://ev-green-two.vercel.app/`, usada em `canonical`, `og:url`, `og:image`, JSON-LD, `robots.txt` e `sitemap.xml`. **Ao definir o domínio próprio, trocar em todos esses lugares** (buscar `ev-green-two`).
  - **SEO:** title/description com "Boa Vista - RR"; Open Graph + Twitter com `assets/img/og-evgreen.jpg` (1200×630, recorte da foto real da fachada); JSON-LD `@graph` com `Organization` + duas `AutomotiveBusiness` (endereço, CEP, coordenadas e link dos Maps informados). Sem horário, preço ou potência no JSON-LD até o cliente confirmar. Favicons em múltiplos de 48 px (`favicon.ico` na raiz, `favicon-{48,96,192}.png`), exigência do Google.
  - **CRO:** texto de apoio da Hero diz o quê e onde; links do WhatsApp com mensagem pronta ("Vim pelo site…", ajuda o cliente a saber a origem do contato); botão "Ver localização" (que abria o WhatsApp) virou "Tirar dúvidas no WhatsApp"; ordem do menu = ordem da página (Estações antes de Como funciona); botão flutuante de WhatsApp (`.wa-float`) aparece depois da Hero e some na seção de contato e com o menu aberto. Para remover: apagar o `<a class="wa-float">` do HTML.
  - **Performance:** `srcset` nas fotos das unidades (`-480`), miniaturas da galeria (`-thumb-500`) e Hero (`hero-1600`); scroll do header, menu ativo e botão flutuante via `IntersectionObserver` (sem layout forçado). `vercel.json`: cache de 1 ano nas fontes, 7 dias nas imagens; CSS/JS ficam no padrão da Vercel (revalida), porque os nomes não têm hash. **Se trocar uma imagem mantendo o mesmo nome, visitantes podem ver a antiga por até 7 dias**: prefira um nome novo.
  - **Acessibilidade:** links do menu brancos enquanto o header está transparente sobre a foto (cinza dava ~2,8:1); com o menu mobile aberto, o resto da página fica `inert`; links "Ver no mapa" com nome único para leitor de tela.

- A prévia anterior (https://ev-green-chargeway.lovable.app) foi feita no Lovable e **seu código não está neste repositório**. Use-a só como referência de conteúdo/estrutura; não assuma que algo dela está aprovado pelo cliente.
- Ao definir a stack, prefira algo simples e leve (site estático, sem backend). Registre aqui a decisão e os comandos de build/dev/teste.

## 3. Informações comerciais

- Projeto **contratado** (não é proposta). Cliente autorizou o início.
- Valor total: R$ 1.200 — entrada de R$ 600 recebida; saldo de R$ 600 na conclusão.
- O escopo é o de um site institucional. Funcionalidades além disso (sistema, painel, backend, integração com o app) estão fora do acordado: sinalize antes de implementar.

## 4. Identidade visual e referências

- Direção: tecnologia, modernidade, confiança; premium, limpo e profissional.
- **Tema escuro.** Paleta **proposta** como direção visual do site (ainda sujeita à validação do cliente; **não é a identidade visual oficial da empresa**). Se o cliente fornecer logotipo ou cores oficiais, eles prevalecem:
  - `#07111C` fundo principal (azul-marinho profundo)
  - `#101F32` superfícies/cards
  - `#00E5D0` destaque ciano
  - `#00AFA5` destaque verde-água / estados secundários
- Imagens: veículos elétricos e estações de recarga. Priorize materiais **fornecidos ou autorizados pelo cliente**. Não reutilize imagens de terceiros (inclusive do Instagram) sem autorização confirmada.
- Mobile first, com atenção especial à experiência mobile.
- Evitar: cara de template genérico, excesso de efeitos e animações, decoração sem função, informação inventada.
- **Referência de qualidade:** https://whitebubbles.com.br/ (outro site do mesmo cliente). Use como padrão de organização e acabamento; **não copie o conteúdo nem a identidade visual**.
- Instagram oficial: https://www.instagram.com/evgreenrr/. Serve de referência para pesquisar conteúdo e identidade. **Isso não autoriza automaticamente reutilizar as imagens dele.** Antes de usar qualquer imagem no site, confirme com o cliente.

## 5. Estrutura e funcionalidades previstas

Orientação inicial (ajustável):

1. Hero / apresentação principal
2. Sobre a empresa
3. Estações e unidades de recarga
4. Como funciona a recarga
5. Aplicativo EV GREEN (links Android e iOS)
6. Benefícios e diferenciais
7. Galeria de imagens
8. Perguntas frequentes
9. Contato + formulário que abre o WhatsApp com a mensagem preenchida (`https://wa.me/5595991386959?text=...`)

Tudo implementado na v1 (ver seção 2). Seções 3 e 4 aparecem na ordem Estações → Como funciona, como no mockup aprovado.

## 6. Dados conhecidos

| Dado | Valor | Situação |
|---|---|---|
| WhatsApp | (95) 99138-6959 → `5595991386959` | Informado; testar o funcionamento |
| E-mail | evgreen100925@gmail.com | Informado |
| Instagram | @evgreenrr | Confirmado |
| Unidades | **Cidade Satélite:** Av. Consolação de Matos, 289 — Cidade Satélite, Boa Vista - RR, 69317-474. **São Francisco:** R. Valério Magalhães, 266 — São Francisco, Boa Vista - RR, 69305-150. Links do Google Maps no `index.html` | Informado pelo desenvolvedor (dez/2026) com links do Google Maps |
| App Android | https://play.google.com/store/apps/details?id=br.com.evgreen.app | Informado pelo desenvolvedor (dez/2026); abrir e conferir |
| App iOS | https://apps.apple.com/br/app/ev-green/id6805609885 | Informado pelo desenvolvedor (dez/2026); abrir e conferir |
| Domínio | evgreen.com.br **está ocupado** | Alternativa não definida |

## 7. Pendências e informações a validar

Até a confirmação pelo cliente, **não publique estes dados como fatos**. Use placeholders claramente marcados (ex.: `<!-- TODO: validar com cliente -->`) ou omita a informação.

- [x] Stack e estrutura do projeto (HTML/CSS/JS estático — ver seção 2).
- [x] Unidades: duas — Cidade Satélite e São Francisco, com endereço e link do Google Maps (informado pelo desenvolvedor, dez/2026). [x] Fotos de cada unidade (baixa resolução; pedir maiores).
- [ ] Paleta de cores: validar a proposta com o cliente ou receber as cores oficiais.
- [ ] Potência dos carregadores e tipos de conectores.
- [ ] Horários de funcionamento e preços (e se devem ser divulgados).
- [ ] Links do app: recebidos e aplicados; falta abrir cada um e confirmar que é o app certo.
- [x] Logo oficial aplicada (raster). [ ] Pedir versão vetorial.
- [x] Foto de capa da Hero aplicada (2000px). [ ] Se houver arquivo maior/original da câmera, trocar para ganhar nitidez em telas 2K+.
- [ ] FAQ "Preciso utilizar o aplicativo?": confirmar se o app é obrigatório para iniciar a recarga.
- [ ] Imagens reais da empresa, das estações e do app, fornecidas ou autorizadas pelo cliente; logotipo em boa resolução (de preferência SVG).
- [ ] Textos institucionais (história, missão, diferenciais) validados pelo cliente.
- [ ] Conteúdo do FAQ: reescrito (dez/2026) com 7 perguntas, sem inventar dados. Pendentes com TODO no HTML: tipos de conector/potência, app obrigatório, preços/horários (e se divulgar), se atende frotas/empresas (remover a pergunta se não).
- [ ] Teste do link do WhatsApp e do formulário.
- [ ] Mapas e localização (embed do Google Maps / link de rota para cada unidade).
- [ ] Domínio (evgreen.com.br ocupado; verificar a disponibilidade real de alternativas antes de sugerir) e hospedagem/publicação.
- [ ] Depois de publicar: cadastrar o site no Google Search Console (enviar `sitemap.xml`) e criar/reivindicar os perfis das duas unidades no Google Business Profile (maior impacto em busca local).

## 8. Regras para trabalhar no código

- Entenda o que existe antes de mudar; não recrie do zero sem necessidade; preserve o que funciona.
- Evite dependências desnecessárias. Mantenha a arquitetura consistente depois de definida.
- Prioridades: responsividade (mobile), desempenho (imagens otimizadas, lazy loading), acessibilidade (contraste no tema escuro, `alt`, HTML semântico, foco visível) e SEO básico (title, meta description, Open Graph, dados locais).
- **Nunca invente** endereços, links de app, horários, preços, potência, conectores, disponibilidade, depoimentos ou números.
- Não exponha credenciais, tokens, chaves ou dados privados no código nem na documentação.
- Teste as alterações (build + verificação visual em mobile e desktop) antes de dar por concluído.
- Ao resolver uma pendência ou tomar uma decisão técnica, atualize este arquivo.
