# Relatório de validação — Abertura cinética ARDOS V003

Data: 27/11/2026 (America/Sao_Paulo). Ambiente: Chromium headless (Playwright) em Linux, servido por `python3 -m http.server` local, com toda requisição externa bloqueada.

Classificação de evidência: **E3, teste em simulador**. Não há validação em aparelho real e a entrega não está homologada.

Como reproduzir: `python3 tests/validate_assets.py` e `python3 tests/test_intro.py` (36 verificações). A saída fica em `tests/resultado_testes.json`.

| Critério | Resultado | Evidência |
|---|---|---|
| ARDOS entra antes de sportswear | APROVADO | primeira aparição (ms): {"1": 45, "2": 75, "3": 105, "4": 140, "5": 170, "6": 500, "7": 510, "8": 520, "9": 535, "10": 550, "11": 560, "12": 575, "13": 585, "14": 600, "15": 615} |
| ARDOS utiliza ardos_fonte.otf | APROVADO | contornos regerados da fonte e idênticos (validate_assets.py) |
| sportswear utiliza ardos_sportswear.otf | APROVADO | idem |
| sportswear é escrito em minúsculas | APROVADO | sportswearText: 'sportswear'; sem text-transform |
| Formação horizontal: sportswear à esquerda, ARDOS à direita | APROVADO |  |
| Os quinze caracteres têm movimentos independentes | APROVADO |  |
| A entrada transmite movimento atlético | NÃO TESTADO | julgamento estético; arranque, inércia, ultrapassagem, inclinação e raias implementados e conferidos nos quadros, mas exige aprovação humana |
| A espiral percorre uma volta completa | APROVADO | varredura por caractere: mín 233°, máx 514°, média 335°; giro próprio de cada letra: 360° |
| O logotipo final preserva a composição original | APROVADO | comparação de tinta com o ARDOS.html na mesma escala (×3,4): largura do símbolo +1 px, altura -1 px, largura de ARDOS -1 px, vão entre A e ARDOS -2 px, alinhamento horizontal +0.0 px |
| O símbolo A superior está presente | APROVADO |  |
| A marca pulsa exatamente duas vezes | APROVADO | picos [1.06, 1.1] |
| A bola deriva de ball.svg | APROVADO |  |
| Não existe gramado / chão visível / plataforma ou horizonte | APROVADO | elementos desenhados: ellipse, g, path |
| A bola não atravessa o plano virtual | APROVADO | menor folga 0.000 px |
| A sombra reage à altura da bola | APROVADO | {"rxAlto": 271.6, "rxBaixo": 182, "opAlto": 0.369, "opBaixo": 0.838} |
| A bola executa um único quique | APROVADO | 2 contatos (impacto + pouso) |
| Cortina do Champions: capa azul sobe em elipse e depois a camada rosa | APROVADO | ["ellipse(80% 50.99% at 50% 0%)", "ellipse(80% 136.57% at 50% 0%)", "ellipse(80% 0% at 50% 0%)", "ellipse(80% 1.66% at 50% 0%)"] |
| Cores: marca e bola turquesa, fundo azul profundo, rosa | APROVADO | {"marca": "#65e3df", "bola": "#65e3df", "fundo": "rgb(13, 21, 43)", "rosa": "rgb(186, 0, 100)"} |
| A página principal fica completamente acessível | APROVADO | {"hud": false, "cls": "", "inert": false, "topo": "MAIN", "wheel": false} |
| Durante a abertura, ponteiro e rolagem não chegam à página | APROVADO | {"todos": true, "rodaBloqueada": true} |
| A animação é executada a cada recarregamento | APROVADO |  |
| A animação não se repete continuamente | APROVADO |  |
| Redimensionar não reexecuta | APROVADO |  |
| A duração corresponde à configuração (2.500 ms) | APROVADO | evento após 2520 ms, motivo concluida |
| Duração configurável 2.000 ms | APROVADO | 2014 ms |
| Duração configurável 4.000 ms | APROVADO | 4010 ms |
| A interface é liberada em caso de erro (assets ausentes) | APROVADO | {"hud": false, "cls": ""} |
| Erro durante a animação libera a interface | APROVADO | {"motivo": "erro", "duracaoRealMs": 319} |
| Trava de 4.000 ms libera a interface se a animação travar | APROVADO | {"motivo": "limite", "duracaoRealMs": 4001} |
| O modo de movimento reduzido funciona | APROVADO | {"motivo": "reduzida", "duracaoRealMs": 1006} |
| Pular com Escape | APROVADO | {"motivo": "pulada", "duracaoRealMs": 528} |
| Chamadas repetidas não duplicam instâncias | APROVADO | 1 camada(s) |
| Sem deslocamento de layout | APROVADO | CLS = 0.0000 |
| Os recursos originais permanecem intactos | APROVADO | SHA-256 iguais aos do ZIP recebido (validate_assets.py) |
| O funcionamento offline foi verificado | APROVADO | 0 requisições externas |
| Palco 1:1 em 390×844, 1440×900 e 3440×1440 | APROVADO | palco quadrado; letras começam fora da viewport; quadros em docs/evidencias/ |
| 60 FPS | NÃO TESTADO | indicativo em headless sem GPU: intervalo médio 18.1 ms (≈55 FPS), pior 33.5 ms |
| O README_FIRST.md está completo | APROVADO | 16 tópicos pedidos, conferidos manualmente |
| Safari/iOS, Firefox, celular real, leitor de tela | NÃO TESTADO | sem acesso a esses ambientes nesta sessão |

## Revisão visual

Os quadros foram inspecionados em `docs/evidencias/sequencia_quadros.png` (24 instantes, de 100 a 2.495 ms, na duração real de 2.500 ms) e nos três tamanhos de tela.

V003: a marca e a bola em turquesa sobre o azul profundo, o fundo técnico (brilho, grade e varredura) e a cortina em elipse (capa azul → camada rosa) foram conferidos nos quadros. As medições de movimento são feitas na timeline real de 2.500 ms, convertendo os instantes da base de 3.000 ms.

Ajustes herdados da V002:

- **Entrada:** o movimento passou a usar progresso monotônico com ultrapassagem curta, e as letras passaram a correr em raias. Antes, as letras se empilhavam ao se ultrapassar.
- **Metamorfose:** passou a usar todos os contornos de cada letra. O A e o R "vazados" perdiam uma das partes, e havia um esmaecimento cinza no primeiro quadro.
- **sportswear:** foi centralizado sob a tinta de ARDOS, e não sob o contêiner. Isso corrigiu um desvio de 16 px.
- **Sombra:** passou a ser recortada pelo disco da bola, para não aparecer através dos gomos.

Durante a entrada, os pares de letras ainda se tocam por 1 a 2 quadros (16 ms) nas ultrapassagens. São 5 momentos curtos, medidos pelas caixas das letras.

## Decisões de Rafael aplicadas na V003 (27/11/2026)

- Duração de 2.500 ms e nenhum controle de velocidade na demonstração.
- Marca e bola em verde-água/turquesa (`--cyan` #65e3df).
- Fundo azul profundo (`--ardos-navy` #0d152b).
- Rosa do Champions (`--logo-magenta-deep` #ba0064) na camada acessória.
- Fundo e cortina da abertura `champions_ardos_abertura_loja_ardos_20261127`.

## Suposições (decisões estéticas não definidas no prompt, todas em `js/config.js`)

1. **sportswear na marca final:** 11 px de referência, espaçamento de 1 em e linha de base 16 px abaixo da de ARDOS.
2. **Formação horizontal:** sportswear a 1,6× do tamanho final, espaçamento de 0,12 em e vão de 64 px.
3. **Escala da marca:** `brandScale` 3,4 no palco 1080.
4. **Bola e chão:** bola com 30% do palco e chão invisível a 86%.
5. **Raias de ultrapassagem:** 1,08× a altura da palavra.
6. **Sombra:** preta, opacidade de 0,18 a 0,95.
