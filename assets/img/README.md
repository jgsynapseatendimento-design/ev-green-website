# Imagens do site

Fotos: só a logo e a foto da fachada (Hero) foram enviadas até agora. Ao receber, salvar aqui (WebP, otimizado) e descomentar o `<img>` correspondente em `index.html` (procure por `TODO`).

| Arquivo esperado | Onde aparece | Tamanho sugerido |
|---|---|---|
| `logo-evgreen*.webp/png` | header, rodapé | ✅ já aplicado (raster). Ideal: receber SVG |
| `hero-{800,1280,2000}.webp`, `hero-mobile.webp` | Hero (fachada) | ✅ já aplicado. Original em `assets/brand/` |
| `sobre.webp` | Sobre (veículo conectado ao carregador) | 1200×900 |
| `unidade-cidade-satelite-{400,535}.webp` | Card Cidade Satélite | ✅ do original (535 px, nativo). Ideal: foto original da câmera |
| `unidade-sao-francisco-{400,614}.webp` | Card São Francisco | ✅ do original (614 px, nativo). Ideal: foto original da câmera |
| `app-tela.webp` | Tela real do app no celular | 1170×2532 |
| `galeria-N-<largura>.webp` | Galeria (card e ampliação, mesmo arquivo) | ✅ do original (~500 px, nativo). Nunca ampliar; pedir originais maiores |

## Variantes geradas (dez/2026, site anterior; no redesign só os favicons estão em uso; a imagem de compartilhamento agora é og-evgreen-hero.jpg)

Usadas via `srcset` para não baixar imagem maior que o necessário. Ao trocar uma foto, regenere também a variante menor.

| Arquivo | Origem |
|---|---|
| `unidade-*-480.webp` | redução de `unidade-*.webp` |
| `galeria-N-thumb-500.webp` | redução de `galeria-N-thumb.webp` |
| `hero-1600.webp` | `../brand/hero-fachada-original.webp` |
| `og-evgreen.jpg` (1200×630) | recorte de `../brand/hero-fachada-original.webp` (antiga imagem de compartilhamento, sem uso desde dez/2026) |
| `og-evgreen-hero.jpg` (1200×630) | `../brand/hero-camadas/cena-completa-canva-1680.png` (cena da hero atual), corte de 20 px no topo e 42 px embaixo para 1,905:1, redução Lanczos, JPEG q2 (FFmpeg). Imagem de compartilhamento (og:image, twitter:image, JSON-LD) |
| `favicon-{48,96,192}.png`, `/favicon.ico` | `icon-512.png` |
