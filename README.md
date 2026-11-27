# Loja oficial ARDOS — página "Em breve" · Beta 001 2026.11

Página única e estática (HTML, CSS e JavaScript nativos, sem dependências externas). Funciona offline e no GitHub Pages.

- **Abertura:** a animação cinética ARDOS (Kinetic HUD **V003**, 2,5 s). As letras ARDOS e sportswear entram em campo, giram em espiral, formam a marca, pulsam e viram a bola, que quica. A cortina do Champions sobe e revela a página.
- **Hero:** logo oficial ARDOS à esquerda, botão **Contato** à direita, que abre o WhatsApp da ARDOS ((41) 99765-0283), e o título "Loja oficial ARDOS — Em breve".
- **Rodapé compacto:** © 2026 ARDOS SPORTSWEAR · Beta 001 2026.11.
- **Movimento reduzido:** não há botão. Se o aparelho pede menos movimento (`prefers-reduced-motion`), a abertura mostra só a marca parada e some em 0,3 s.
- **Compartilhamento e ícones:**
  - metadados Open Graph e X (banner de 1200 × 630);
  - `favicon.ico`, `favicon.svg`, PNG de 32 px;
  - `apple-touch-icon` de 180 px;
  - `site.webmanifest` com ícones de 192 e 512 px.

## Estrutura

```text
index.html                     página
assets/css/loja.css            estilos da página
assets/abertura/               abertura V003 (cópia sem alteração do pacote ARDOS_SPORTSWEAR_KINETIC_HUD_V003_OFFLINE.zip)
  css/ardos-intro.css
  js/config.js  js/assets.js  js/ardos-intro.js
assets/img/                    logo oficial (ardos_logo_branco.svg), favicon.svg, ícones PNG, banner_compartilhamento.jpg
favicon.ico  site.webmanifest  .nojekyll
tools/gerar_icones_e_banner.py regera favicon, ícones e banner a partir do logo oficial
docs/abertura/                 documentação da V003 (README_FIRST, STORYBOARD, ASSET_INVENTORY, VALIDATION_REPORT)
```

Os documentos em `docs/abertura/` descrevem o pacote de origem, que inclui a página de demonstração com controles. Aqui a abertura roda sem controles.

## Publicar

Em Settings → Pages → Deploy from a branch → `main` / raiz. O endereço será `https://victormordekai.github.io/loja_ARDOS/`. É esse o endereço usado no `canonical` e nas imagens de compartilhamento. Se o domínio mudar, troque-o no `<head>` do `index.html`.

## Para testar localmente

```bash
python3 -m http.server 8080
# http://localhost:8080/
```

## Pendências

- A fonte `ardos_sportswear.otf`, de onde vêm os contornos do "sportswear" na abertura, é uma fonte de TESTE (kit tipográfico de 27/11/2026), sem verificação de licença da tipografia original.
- Não foi testado em Safari/iOS, Firefox nem celular real. A prévia real no WhatsApp depende do Pages ligado.

Vestimos Identidades. Entregamos Confiança.
