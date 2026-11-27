# Inventário de recursos — Abertura cinética ARDOS V003

Auditoria do `ARDOS.zip` recebido em 27/11/2026. A estrutura recebida tinha só `ARDOS/`, `ARDOS.html`, `fonts/` e `image/`. Os caminhos foram validados na extração (nenhum absoluto ou com `..`). O ZIP não continha scripts.

## Originais (intactos)

| Arquivo | SHA-256 | Observação |
|---|---|---|
| `ARDOS.html` | `9195111655af11edf1b49bba13b8cd9afed1deeac4945916855122840275cf9e` | Referência da composição: fundo #111111, A a 95 px com line-height 0,5, ARDOS a 40 px com letter-spacing 2 px, margin-top 10 px e padding-left 10 px |
| `fonts/ardos_fonte.otf` | `7c60b13db87f9672208cd591f98c563ee6ab1b74d0bb2c776867e081f2cbe390` | "Ardos Display Regular", CFF, 1000 upm, 165 glifos, A–Z e a–z |
| `fonts/ardos_sportswear.otf` | `1f61900ac93e0477aa80cd3fdebe9e51a2c2f9575016a50beea8bac7a0a73e18` | "Ardos Sportswear Regular", CFF, 1000 upm, 162 glifos. **Já estava no ZIP**, então não foi preciso incorporá-la. Registrada como fonte de TESTE no kit tipográfico de 27/11/2026 |
| `image/ball.svg` | `81f917c3e08a0faf428351b4aaa02740389f66d5d64f9eb3d6991ff53c29c005` | viewBox 1254 × 1254. Um único `<path>` preto, com `fill-rule` evenodd e 17 subcaminhos (anel e gomos). Tinta medida: caixa [91, 98, 1159, 1166], centro (625.0, 632.0), raio 534.0, anel de 23 unidades |

## Mapeamento dos glifos usados

Os glifos foram lidos com o fontTools e convertidos para coordenadas SVG (Y para baixo), sem redesenho. As minúsculas de sportswear foram confirmadas no cmap da fonte proprietária: `s p o r t w e a`, todas presentes.

| Fonte | Caractere | Glifo | Avanço | Contornos |
|---|---|---|---|---|
| `fonts/ardos_fonte.otf` | A | `A` | 702 | 2 (0 contraforma) |
| `fonts/ardos_fonte.otf` | R | `R` | 704 | 2 (0 contraforma) |
| `fonts/ardos_fonte.otf` | D | `D` | 697 | 2 (1 contraforma) |
| `fonts/ardos_fonte.otf` | O | `O` | 752 | 2 (1 contraforma) |
| `fonts/ardos_fonte.otf` | S | `S` | 623 | 1 (0 contraforma) |
| `fonts/ardos_sportswear.otf` | a | `a` | 511 | 2 (1 contraforma) |
| `fonts/ardos_sportswear.otf` | e | `e` | 533 | 2 (1 contraforma) |
| `fonts/ardos_sportswear.otf` | o | `o` | 536 | 2 (1 contraforma) |
| `fonts/ardos_sportswear.otf` | p | `p` | 564 | 2 (1 contraforma) |
| `fonts/ardos_sportswear.otf` | r | `r` | 322 | 1 (0 contraforma) |
| `fonts/ardos_sportswear.otf` | s | `s` | 497 | 1 (0 contraforma) |
| `fonts/ardos_sportswear.otf` | t | `t` | 222 | 1 (0 contraforma) |
| `fonts/ardos_sportswear.otf` | w | `w` | 682 | 1 (0 contraforma) |

O A e o R de `ardos_fonte.otf` são "vazados" (stencil): têm duas partes cheias cada. A metamorfose trata cada parte separadamente.

## Derivados (gerados por `tools/extract_glyphs.py`)

- `js/assets.js`: contornos dos glifos (`d`), avanços, caixas, contornos reamostrados (72 pontos, só para a metamorfose) e o `d` da bola, copiado literalmente.
- `image/generated/ardos_glyphs.svg` e `image/generated/sportswear_glyphs.svg`: os mesmos contornos em branco sobre #111111, para conferência visual (as cores da animação vêm do `config.js`).

`tests/validate_assets.py` regera os contornos e confirma que coincidem com as fontes, e que o `d` da bola é idêntico ao do `ball.svg`.

## Cores (V003)

As cores foram copiadas dos tokens de `assets/css/styles.css` do repositório `victormordekai/Champions_ARDOS` (branch `arbitro/abertura-loja-ardos`, commit `9af4138`, o mesmo do pacote `champions_ardos_abertura_loja_ardos_20261127.zip`):
- `--ardos-navy` #0d152b;
- `--cyan` #65e3df;
- `--logo-magenta-deep` #ba0064;
- `--logo-cyan` #07ddf4.

Nenhuma cor nova foi criada.
