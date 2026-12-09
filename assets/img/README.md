# Imagens do site

Fotos: só a logo e a foto da fachada (Hero) foram enviadas até agora. Ao receber, salvar aqui (WebP, otimizado) e descomentar o `<img>` correspondente em `index.html` (procure por `TODO`).

| Arquivo esperado | Onde aparece | Tamanho sugerido |
|---|---|---|
| `logo-evgreen*.webp/png` | header, rodapé | ✅ já aplicado (raster). Ideal: receber SVG |
| `hero-{800,1280,2000}.webp`, `hero-mobile.webp` | Hero (fachada) | ✅ já aplicado. Original em `assets/brand/` |
| `sobre.webp` | Sobre (veículo conectado ao carregador) | 1200×900 |
| `unidade-cidade-satelite.webp` | Card Cidade Satélite | 800×500 |
| `unidade-sao-francisco.webp` | Card São Francisco / Centro | 800×500 |
| `app-tela.webp` | Tela real do app no celular | 1170×2532 |
| `galeria-N.webp` + `galeria-N-thumb.webp` | Galeria (ampliação já pronta) | 1600px / 800px |

## Variantes geradas (dez/2026)

Usadas via `srcset` para não baixar imagem maior que o necessário. Ao trocar uma foto, regenere também a variante menor.

| Arquivo | Origem |
|---|---|
| `unidade-*-480.webp` | redução de `unidade-*.webp` |
| `galeria-N-thumb-500.webp` | redução de `galeria-N-thumb.webp` |
| `hero-1600.webp` | `../brand/hero-fachada-original.webp` |
| `og-evgreen.jpg` (1200×630) | recorte de `../brand/hero-fachada-original.webp` (imagem de compartilhamento) |
| `favicon-{48,96,192}.png`, `/favicon.ico` | `icon-512.png` |
