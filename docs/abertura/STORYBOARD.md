# Storyboard e especificação técnica — Abertura cinética ARDOS V003

A V003 une a animação cinética da V002 ao fundo e à cortina da abertura do Champions ARDOS.

- **Duração padrão:** 2.500 ms. Os tempos abaixo são os reais a 2.500 ms; entre parênteses, a base de 3.000 ms usada no `config.js`. Com outra duração, tudo é reescalado, inclusive a gravidade.
- **Palco:** lógico de 1080 × 1080, com proporção 1:1 em qualquer tela.
- **Quadros de referência:** `docs/evidencias/sequencia_quadros.png`.

## Cores (tokens do Champions ARDOS, `assets/css/styles.css`)

| Uso | Token | Valor |
|---|---|---|
| Fundo (capa) | `--ardos-navy` | #0d152b |
| Marca e bola | `--cyan` | #65e3df (verde-água / turquesa) |
| Camada acessória da cortina | `--logo-magenta-deep` | #ba0064 |
| Brilho, grade e varredura | `--logo-cyan` | #07ddf4 |

## Sequência

| Etapa | Tempo real em ms (base) | O que acontece |
|---|---|---|
| Fundo | 33–1.200 (40–1.440) | No azul profundo, com brilho ciano ao centro, a grade técnica acende e assenta. Entre 83 e 833 ms (base 100–1.000), uma linha ciano varre a tela de cima para baixo. |
| 01 · ARDOS entra | 0–333 (0–400) | A→R→D→O→S entram pela esquerda, de fora da viewport, com arranque, inércia, ultrapassagem curta e inclinação. As que vêm depois passam pelas que já chegaram em raias alternadas. |
| 02 · sportswear entra | 333–667 (400–800) | As 10 letras entram, mais ágeis, e param à esquerda: `sportswear     ARDOS`. |
| 03 · Espiral | 667–1.083 (800–1.300) | As 15 letras seguem umas às outras numa espiral de Arquimedes no sentido horário, com raio decrescente. Cada uma gira 360° sobre si mesma. |
| 04 · Marca oficial | 983–1.167 (1.180–1.400) | Uma cópia do glifo A nasce sobre o A de ARDOS e sobe até a posição do símbolo. |
| 05 · Pulsação | 1.167–1.317 e 1.333–1.500 | Duas batidas: 1,06 e 1,10. |
| 06 · Metamorfose | 1.500–1.792 (1.800–2.150) | Cada parte cheia das letras vira uma fatia do anel externo da bola, e as contraformas encolhem. A bola original (`ball.svg`) é revelada por máscara a partir do centro. |
| 07–08 · Queda e sombra | 1.792–2.083 (2.150–2.500) | Queda com gravidade, um quique (restituição 0,32) e estabilização sobre o chão invisível (`groundY`, 86% do palco). A sombra preta reage à altura da bola. |
| 09 · Cortina | 2.100–2.500 (2.520–3.000) | A capa azul sobe em elipse e leva a bola (2.100–2.400). A camada rosa aparece e sobe em seguida (2.200–2.500). A página fica livre e o evento `ardos:intro:complete` é emitido. |

## Arquitetura

- **Camadas:** a camada HUD (`.ardos-intro`, fixa) contém a camada acessória rosa e, por cima, a capa azul com a grade, a varredura e o palco SVG 1:1.
- **Cortina:** a capa e a camada rosa sobem por `clip-path: ellipse(80% N% at 50% 0%)`, com N de 140% a 0%, na curva `cubic-bezier(.7, 0, .2, 1)` da abertura do Champions.
- **Timeline:** uma timeline central em `requestAnimationFrame`. Ela termina e remove a camada.
- **Glifos:** são `<path>` com os contornos das fontes originais.
- **Medidas da marca final:** as do `ARDOS.html`.
- **Segurança:**
  - uma cobertura azul por CSS antes da primeira pintura, que some sozinha em 4 s;
  - uma trava em JavaScript de 4 s;
  - qualquer exceção libera a página.
