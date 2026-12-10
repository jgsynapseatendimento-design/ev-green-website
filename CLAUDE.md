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

**Estado atual do código (dez/2026):** site estático implementado (v1), sem build. Única dependência: GSAP 3.15.1 (motion v2), hospedado no próprio site em `assets/js/vendor/`, sem CDN e sem npm em tempo de execução; o site funciona completo se ele falhar.

- **Stack:** HTML + CSS + JavaScript puro. Arquivos: `index.html`, `assets/css/styles.css`, `assets/js/main.js`, mais `assets/js/vendor/{gsap,ScrollTrigger,CustomEase}.min.js` (copiados do pacote do npm com `npm pack gsap@3.15.1`; não editar).
- **Fonte:** Archivo (variável, eixos peso e largura), self-host em `assets/fonts/` (sem Google Fonts em runtime).
- **Rodar local:** `python3 -m http.server 8000` na raiz e abrir http://localhost:8000.
- **Imagens:** nenhuma foto real no repo ainda. Espaços reservados marcados com `TODO` no HTML; lista de arquivos esperados em `assets/img/README.md`.
- **Logo:** arquivo enviado pelo desenvolvedor (dez/2026) guardado sem alteração em `assets/brand/logo-evgreen-original.webp` (é o avatar circular, fundo azul). Para o site, o fundo azul foi removido por chave de cor, sem mexer no desenho: `assets/img/logo-evgreen.png` (mestre) e `logo-evgreen-{320,480,640}.webp`. Favicons (`favicon-64.png`, `apple-touch-icon.png`, `icon-512.png`) são o avatar circular original. A logo tem texto branco: **só usar sobre fundo escuro**. Pedir ao cliente a versão vetorial (SVG/PDF) para substituir.
- **Hero:** foto da fachada enviada pelo desenvolvedor (dez/2026), guardada sem alteração em `assets/brand/hero-fachada-original.webp` (2000×1130). No site: `assets/img/hero-{800,1280,2000}.webp` (nitidez leve, sem mudar cor) via `srcset`, e `hero-mobile.webp` (recorte vertical centrado no letreiro) para celular em pé. Enquadramento em `styles.css` (seção hero), dez/2026 a pedido do desenvolvedor: foto **inteira na largura, presa no topo** (céu, bandeira e letreiro visíveis), véu mais leve; se a tela for mais alta que a foto, `hero-blur.webp` (já desfocada) completa embaixo. Celular em pé continua com o recorte do letreiro. Sem parallax, sem ícone de rolagem e sem `backdrop-filter` (deixava o site travando). Uma tentativa de "afastar a câmera" com IA (Canva) foi descartada: o cliente quer a foto real como está. O "letreiro" provisório com a logo foi removido.
- **Imagens ilustrativas (dez/2026):** `sobre-{800,1200,1600}.webp` e `app-ilustracao-{800,1200}.webp` foram geradas por IA (Canva) e aparecem com a etiqueta "Imagem ilustrativa" (a do app **não é a tela real do app**). Cards de unidade com fotos reais enviadas pelo desenvolvedor (dez/2026): originais em `assets/brand/unidade-{cidade-satelite,sao-francisco}-original.webp`, recorte 4:3 em `assets/img/unidade-*.webp` (originais têm baixa resolução, ~550-600px; pedir versões maiores). Galeria (dez/2026): 3 fotos reais enviadas pelo desenvolvedor, na ordem pedida (conector, fachada com BYD, carregador de parede); originais em `assets/brand/galeria-{1,2,3}-original.png`, miniatura recortada 5:4 (`galeria-N-thumb.webp`) e ampliação com a foto inteira (`galeria-N.webp`), só redimensionadas com nitidez leve. Originais são de baixa resolução (~500px); pedir maiores; os recortes anteriores e o carregador gerado por IA foram removidos. Trocar as ilustrativas por fotos/capturas reais quando o cliente enviar.
- **Formulário:** sem backend; valida e abre o WhatsApp com a mensagem preenchida.
- **Versão 1 de manutenção (dez/2026, branch `v1-correcoes`):** bugs do reveal e do menu ativo corrigidos, hovers restritos a mouse, CSS morto removido, tempos de animação reduzidos. Detalhes:
  - Revelação ao rolar usa `animation` (`reveal-up`, 0,6s, 18px) em vez de `transition`, para não sobrescrever as transições dos cards; o stagger (60ms) vai na variável `--reveal-delay`, não em `transitionDelay` inline.
  - Menu ativo: a seção com o maior `top <= 0` (a que cruzou a marca por último), independente da ordem dos links.
  - Hovers com `transform` só dentro de `@media (hover: hover) and (pointer: fine)`; cor, borda e sombra valem em todos os dispositivos.
  - Só a foto do hero tem `fetchpriority="high"` (o logo do header não tem mais).
  - Tempos: hero termina em ~1,3s; card de estação 0,25s; FAQ abre em 260ms e fecha em 200ms.
  - CSS de 933 para 830 linhas (celular em CSS, `.hero__sign`, `.hero__media::after`, `.rule`, `.photo-slot__note`, variantes antigas da galeria removidos; duplicatas unificadas). Visual conferido pixel a pixel antes/depois em 390, 600, 800, 1080, 1366 e 1920px.
- **Motion v2 (dez/2026):** GSAP 3.15 (núcleo + ScrollTrigger + CustomEase) hospedado em `assets/js/vendor/`, sem CDN; rede de segurança mostra tudo se o GSAP falhar. Regras de motion: só transform/opacity/clip-path, ease-out forte, uma entrada por container, reduced motion = só fade. Detalhes:
  - Substitui o reveal da Versão 1 (IntersectionObserver + `reveal-up`) por `ScrollTrigger.batch` (intervalos 70/50/30/20ms). Coreografia própria no hero (~1,05s), nas estações (fade + foto revelada por `clip-path`), em "Como funciona" (trilha por `--charge`, cada passo aparece quando a corrente chega) e no lightbox (a foto cresce da miniatura e fecha com fade de 180ms; Esc fecha na hora). Tudo dentro de `gsap.matchMedia()`.
  - Curvas: `out` = `cubic-bezier(0.23, 1, 0.32, 1)` (entradas, saídas, toque); `inOut` = `cubic-bezier(0.77, 0, 0.175, 1)` (movimento na tela). No CSS: `--ease-out` e `--ease-in-out`.
  - Rede de segurança: script no `<head>` adiciona `motion-fallback` após 2,5s; o `main.js` adiciona na hora se o GSAP não carregou. Com `motion-fallback`, todo o conteúdo aparece sem animação.
  - Menu, FAQ (altura no WAAPI, 250/200ms), formulário e rodapé ficam sem coreografia de propósito. Sem parallax e sem smooth scroll.
  - Elementos animados pelo GSAP não podem ter `transition` CSS em `transform` (a transição atrasa o tween); por isso saiu a de `.gallery__item`.
  - **Pendente:** confirmar com o cliente se ele quer esse acabamento (é uma dependência nova). Na hospedagem, servir JS/CSS com gzip ou brotli: sem compressão, os ~125 KB do GSAP pioram o LCP mobile.
- **Remap de motion v3 (dez/2026, branch `v3-remap`, diretriz aprovada pelo desenvolvedor):** mesmo GSAP e mesmas regras da v2, reorganizado por seção. Detalhes:
  - `main.js` tem um registro de seções (`createSections`): cada seção (Sobre, Estações, Como funciona, Aplicativo, Benefícios, Galeria, FAQ, Contato) monta **uma** timeline quando entra na tela (`ScrollTrigger.create` com `once`) e a toca uma vez; ordem título → apoio → conteúdo, intervalos 70/50/30/20ms. Substitui o `ScrollTrigger.batch` global. Qualquer `.reveal` fora dessas seções entra sozinho (rede de segurança). "Como funciona" dispara pela lista dos passos; FAQ e Contato pelos próprios blocos.
  - Linguagem única para fotos: fade da caixa + foto revelada de cima para baixo por `clip-path` (Sobre, Estações, Galeria). A ilustração do app só faz fade.
  - Cabo da logo "se desenha" no Sobre e nos Benefícios: a linha cresce por `--draw` (CSS `.cable::before`) e o plugue chega junto da ponta. O plugue é espelhado no CSS: o tween fixa `scaleX: -1, scaleY: 1, rotation: 0`, senão o GSAP lê o espelho como 180°.
  - "Como funciona": cada passo começa quando a corrente chega ao ícone dele; o tempo é calculado na hora (posição real do ícone na trilha + inverso da curva `inOut`), no desktop (trilha horizontal) e até 720px (vertical). A escala de entrada anima o SVG dentro do círculo, não o círculo (que tem transição de hover).
  - Toque: `:active` com `scale(.97)` em 160ms em `.btn`, `.store-btn`, `.social`, `.gallery__open` e `.menu-toggle`; listener passivo de `touchstart` para o iOS aplicar `:active`. Formulário: campo inválido treme 4px (300ms, só sem reduced motion) e a mensagem de status entra com fade de 200ms.
  - Elementos com `transition` em `transform` que o GSAP move (botões do hero) têm a transição desligada durante o tween (`transition: 'none'` + `clearProps`).
  - Pendente: conferir o `:active` no toque em celular real (a emulação do Chrome não aplica `:active` no toque).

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

## 8. Regras para trabalhar no código

- Entenda o que existe antes de mudar; não recrie do zero sem necessidade; preserve o que funciona.
- Evite dependências desnecessárias. Mantenha a arquitetura consistente depois de definida.
- Prioridades: responsividade (mobile), desempenho (imagens otimizadas, lazy loading), acessibilidade (contraste no tema escuro, `alt`, HTML semântico, foco visível) e SEO básico (title, meta description, Open Graph, dados locais).
- **Nunca invente** endereços, links de app, horários, preços, potência, conectores, disponibilidade, depoimentos ou números.
- Não exponha credenciais, tokens, chaves ou dados privados no código nem na documentação.
- Teste as alterações (build + verificação visual em mobile e desktop) antes de dar por concluído.
- Ao resolver uma pendência ou tomar uma decisão técnica, atualize este arquivo.
