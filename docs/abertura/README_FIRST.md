# ARDOS SPORTSWEAR — Abertura cinética e cortina HUD · V003 (offline)

Situação: **TESTE**. Implementado e testado no Chromium (simulador). Não foi validado em Safari, Firefox ou celular real, e não foi homologado.

## 1. Objetivo da animação

Abertura de página que cobre a interface por 2,5 segundos e a revela no fim. A V003 une a animação cinética da V002 ao fundo e à cortina da abertura do Champions ARDOS. As letras entram como jogadores: primeiro ARDOS, depois sportswear. Em seguida se reorganizam em espiral, formam a marca oficial e pulsam duas vezes. A marca vira a bola de futebol, que cai e quica uma vez sobre um chão invisível. Por fim, a cortina do Champions sobe: a capa azul-profunda sai em elipse levando a bola, revela por um instante a camada rosa, que sobe em seguida e libera a página.

**Cores**, todas da paleta do Champions (`assets/css/styles.css`):
- fundo: azul profundo `--ardos-navy` #0d152b, com o brilho, a grade técnica e a linha de varredura em ciano `--logo-cyan` #07ddf4;
- marca e bola: verde-água/turquesa `--cyan` #65e3df;
- camada acessória da cortina: rosa `--logo-magenta-deep` #ba0064.

Nada foi redesenhado. As letras são os contornos lidos das próprias fontes (`ardos_fonte.otf` para ARDOS e o símbolo A, `ardos_sportswear.otf` para sportswear). A bola usa o `d` do `ball.svg` sem alteração, só com a cor trocada para turquesa.

## 2. Arquitetura de diretórios

```text
ARDOS/
├── README_FIRST.md            este arquivo
├── ARDOS.html                 referência original (intacta)
├── ARDOS_ANIMATION.html       demonstração independente, com controles
├── fonts/                     ardos_fonte.otf, ardos_sportswear.otf (intactas)
├── image/
│   ├── ball.svg               original (intacto)
│   └── generated/             ardos_glyphs.svg, sportswear_glyphs.svg (contornos extraídos, para conferência)
├── css/ardos-intro.css        camada HUD, fundo do Champions, palco 1:1 e cortina em elipse
├── js/
│   ├── config.js              todos os parâmetros ajustáveis
│   ├── assets.js              GERADO: contornos dos glifos e d da bola
│   └── ardos-intro.js         motor: tipografia, entrada, espiral, pulsação, metamorfose, física, sombra, cortina, timeline, API
├── tools/extract_glyphs.py    regera assets.js e image/generated a partir das fontes e do ball.svg
├── tests/
│   ├── validate_assets.py     confere originais, glifos e regras (sem navegador)
│   ├── test_intro.py          36 verificações de comportamento no Chromium
│   └── resultado_testes.json  saída do último teste
├── docs/                      STORYBOARD.md, ASSET_INVENTORY.md, VALIDATION_REPORT.md e evidencias/
└── MANIFEST_SHA256.txt
```

O prompt sugeria um módulo JavaScript por etapa. Os módulos foram reunidos em seções de `js/ardos-intro.js` para que a integração use só três scripts. A cortina ficou no mesmo CSS.

## 3. Como executar a demonstração

Na pasta que contém `ARDOS_ANIMATION.html`:

```bash
python -m http.server 8080
```

ou

```bash
python3 -m http.server 8080
```

Depois abra `http://localhost:8080/ARDOS_ANIMATION.html`.

O servidor roda só no seu computador e não precisa de internet. Abrir o arquivo com dois cliques (`file://`) também funciona, porque nada é buscado por rede.

A barra de controles fica fora do palco e acima da HUD:
- **Reproduzir** toca a abertura de novo.
- **Pular** (ou a tecla Esc) encerra a abertura.
- **Movimento reduzido** força o modo sem animação.
- **Quadro** pausa a abertura em qualquer instante, para revisão.

## 4. Como integrar a HUD à página principal

No `<head>` da página, antes de qualquer outro script e **sem `defer`**:

```html
<link rel="stylesheet" href="css/ardos-intro.css">
<script src="js/config.js"></script>
<script src="js/assets.js"></script>
<script src="js/ardos-intro.js"></script>
```

Ajuste os caminhos conforme a pasta. A página não precisa ser reconstruída. O componente cria a própria camada, cobre a tela antes da primeira pintura e remove tudo ao terminar. A página continua carregando por baixo da abertura.

Durante a abertura, cliques, rolagem e Tab ficam bloqueados. A camada intercepta o ponteiro, e roda, toque e teclas de rolagem são barrados enquanto ela existe. A página em si não é alterada: não há `overflow: hidden` nem `inert`, então não há salto de layout nem resíduo se algo falhar. Os controles da demonstração ficam acima da camada (`z-index` maior).

Para saber quando a página foi liberada, escute o evento:

```js
document.addEventListener('ardos:intro:complete', function (e) {
  // e.detail.motivo: concluida | pulada | reduzida | limite | erro
});
```

API pública: `ArdosIntro.init(opcoes)`, `ArdosIntro.play()`, `ArdosIntro.skip()`, `ArdosIntro.destroy()` e `ArdosIntro.seek(ms)` (revisão). `init(opcoes)` mescla `opcoes` sobre `config.js`.

## 5. Execução automática a cada recarregamento

Com `autoplay: true` e `playOnReload: true` (padrão), a abertura toca uma vez por carregamento completo. Nada é guardado no navegador entre visitas, então todo recarregamento toca de novo.

A abertura não toca de novo ao redimensionar a janela, em re-renderizações nem em navegação interna de SPA. Só uma chamada explícita a `play()` a reinicia. Chamadas repetidas a `init()` ou `play()` durante a execução não criam outra camada.

Para controlar manualmente, defina `window.ARDOS_INTRO_MANUAL = true` antes de carregar `ardos-intro.js` e chame `ArdosIntro.play()` quando quiser.

## 6. Como alterar a duração

O padrão da V003 é 2.500 ms (escolhido por Rafael em 27/11/2026). A demonstração não tem controle de velocidade. Para mudar, use `durationMs` em `js/config.js` (de 2.000 a 4.000), ou `ArdosIntro.init({ durationMs: 3000 })`. Toda a timeline é reescalada proporcionalmente, inclusive a gravidade, que é recalculada para o quique continuar sincronizado.

## 7. Como ajustar o movimento das letras

Ajuste o bloco `entry`:
- `ardosStagger` / `sportswearStagger`: intervalo entre letras.
- `ardosRun` / `sportswearRun`: tempo de corrida.
- `overshoot`: quanto a letra passa do ponto, em px.
- `bob`: oscilação vertical.
- `lean`: inclinação na direção do movimento.
- `lane`: altura da raia de ultrapassagem.

Os tempos estão em ms na base de 3.000 e são reescalados para a duração configurada (a 2.500 ms, multiplique por 0,833).

Como ARDOS entra pela esquerda na ordem A→R→D→O→S e o A termina à esquerda, cada letra precisa passar pelas que já chegaram. Para isso, as letras que vêm depois correm em raias alternadas, acima e abaixo, e descem à linha depois de passar.

## 8. Como alterar a trajetória espiral

- `spiralTurns`: número de voltas (padrão 1).
- `spiralDirection`: `'clockwise'` ou `'counterclockwise'`.
- `spiral.stagger`: atraso entre letras.
- `spiral.run`: duração de cada percurso.
- `spiral.spin`: giro próprio de cada letra.

Cada letra percorre uma espiral de Arquimedes, com raio decrescente, centrada no centro óptico da composição.

## 9. Como configurar as duas pulsações

Use `pulseScaleFirst` (1,06), `pulseScaleSecond` (1,10) e `pulseCount`. Os instantes ficam em `timeline.pulso1` e `timeline.pulso2`.

## 10. Como ajustar a queda e o quique

- `restitution`: altura do quique (padrão 0,32).
- `gravity`: `'auto'` (recomendado) ou um número em px/s². Um número que não caiba na janela é recalculado, com aviso no console.
- `groundRatio`: posição do chão invisível (`groundY`), padrão 86% do palco. Esse chão nunca é desenhado.
- `squash`: achatamento no impacto.
- `ballRotation`: giro da bola.
- `ballSize`: diâmetro da bola, como fração do palco.

## 11. Como ajustar a sombra

Use `shadowEnabled` e o bloco `shadow`: `widthRatio`, `spread` (quanto alarga com a altura), `minOpacity`, `maxOpacity` e `impactStretch` (alargamento no impacto). A sombra fica presa ao chão invisível e não aparece através dos gomos vazados da bola.

## 12. Como alterar a abertura da cortina

É o mesmo sistema da abertura do Champions e da Loja Everest: a capa (fundo azul, com o palco) sobe em elipse com a curva `cubic-bezier(.7, 0, .2, 1)` e revela a camada rosa, que sobe logo depois.
- `timeline.cortinaCapa` e `timeline.cortinaAcessoria` definem os dois movimentos; a distância entre eles é o tempo em que o rosa aparece.
- `backgroundColor` e `accentColor` trocam as duas cores.
- `curtainEnabled: false` troca a cortina por um esmaecimento.

O fundo técnico (brilho, grade e varredura ciano) fica em `timeline.grade`, `timeline.varredura` e `glowColor`.

## 13. Como pular a animação

Use a tecla **Esc** (`skipEnabled: true`) ou chame `ArdosIntro.skip()`. A camada esmaece em 0,2 s e a página é liberada.

## 14. Modo de movimento reduzido

Se o sistema pede menos movimento (`prefers-reduced-motion: reduce`), a marca aparece parada por 0,7 s (`reducedMotionHoldMs`) e some em 0,3 s. Não há espiral, pulsação nem quique. Para testar, use `forceReducedMotion: true` ou a caixa da demonstração.

## 15. Como validar os arquivos originais

```bash
python3 tests/validate_assets.py   # originais intactos (SHA-256), glifos = fontes, d da bola idêntico, regras
python3 tests/test_intro.py        # 36 verificações no Chromium (requer playwright)
python3 tools/extract_glyphs.py    # regera js/assets.js se as fontes ou o ball.svg mudarem
sha256sum -c MANIFEST_SHA256.txt
```

## 16. Limitações conhecidas

- **Suposições estéticas, ajustáveis em `config.js`:**
  - o tamanho e o espaçamento de sportswear na marca final (11 px de referência, espaçamento de 1 em, como no logotipo horizontal medido pelo kit tipográfico);
  - as proporções da formação horizontal;
  - a escala geral (`brandScale` 3,4);
  - o tamanho da bola (30% do palco);
  - a posição do chão (86%).
- **A espiral não dá exatamente 360° para todas as letras.** Cada letra termina num ângulo diferente, então a varredura vai de 233° a 514° (média de 335°). Além disso, cada letra gira 360° em torno de si mesma.
- **A metamorfose é híbrida.** As partes cheias das letras viram fatias do anel externo e as contraformas encolhem, enquanto a bola original é revelada por máscara. Não é um morph direto letra→bola, porque as topologias são incompatíveis.
- **A sombra é discreta.** Sobre o azul profundo, uma sombra preta é perceptível, mas sutil. Halo foi evitado de propósito.
- **Mudanças sobre o prompt da V002, a pedido de Rafael (27/11/2026):** fundo azul profundo em vez de #111111, marca e bola em turquesa em vez de branco, e cortina em elipse do Champions em vez dos dois painéis laterais.
- **A fonte sportswear é provisória.** `ardos_sportswear.otf` está registrada como fonte de teste (kit tipográfico de 27/11/2026), ainda sem revisão de designer nem verificação de licença.
- **Testado só no Chromium (headless).** Safari/iOS, Firefox e aparelhos reais não foram testados. O ritmo de 60 FPS não foi confirmado: em headless sem GPU, a V002 e a V003 ficaram em cerca de 17 a 18 ms por quadro, perto de 55 FPS.
- **Falha total do JavaScript.** Se o JavaScript parar depois de montar a camada, a cobertura some sozinha por CSS em 4 s e deixa de interceptar cliques. Nos demais casos, a trava por JavaScript libera a página.

Vestimos Identidades. Entregamos Confiança.
