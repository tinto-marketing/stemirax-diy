# Stemirax DIY — periscópio de 4 espelhos imprimível (revisão 3)

Adaptador de lente inspirado no Stemirax da ÉCLAT Lens Tools: quatro espelhos sobrepõem dois
pontos de vista (separados por ~187 mm) na mesma imagem, direto no sensor.

Manual completo, com 3D de cada peça, simulador óptico e montagem passo a passo:
**https://stemirax-diy.vercel.app**

> Estado: verificado em CAD (interferência entre todas as peças em −4°, 0° e +8°, e traçado de
> raios). Ainda NÃO foi impresso nem testado com câmera — trate a primeira montagem como protótipo.

## Conteúdo
- `stl/` — 21 arquivos, **já na orientação de impressão** (basta centralizar na mesa). Nenhum precisa de suporte.
- `source/stemirax_diy.py` — modelo paramétrico (CadQuery). `python3 stemirax_diy.py` regenera os STLs em `out/`.
- `source/trace2d.py` — traçado de raios 2D (vinheta e distância de convergência).
- `source/check_interference.py` — colisão entre todas as peças em três ângulos dos espelhos.
- `assembly.glb` — montagem completa (um nó por peça).
- `img/` — vistas do conjunto.

## O que imprimir (21 peças, ~750 g de PETG, ~60 h)
| arquivo | qtd | na mesa | perím./infill |
|---|---|---|---|
| body_right, body_left | 1+1 | piso na mesa | 4 / 20% |
| joint_plate_floor | 1 | alojamentos das porcas para cima | 3 / 30% |
| lid_right, lid_left | 1+1 | gravação para cima | 3 / 25% |
| lid_joint_strip | 1 | plano | 3 / 30% |
| outer_frame_right, outer_frame_left | 1+1 | de costas, aba para cima | 4 / 40% |
| inner_frame | 1 | em pé | 3 / 20% |
| inner_top | 1 | ranhuras para cima | 3 / 30% |
| pin_top_x2 | 2 | cabeça na mesa | 100% |
| cursor_x2 | 2 | guias para cima | 100% |
| filter_spacer_x2 | 2 | plano | 100% |
| filter_lip | 1 | plano | 100% |
| rotor | 1 | placa frontal na mesa | 5 / 30% |
| stator_top | 1 | coroa plana na mesa | 5 / 30% |
| stator_bottom_lws15 **ou** stator_bottom_studio19 | 1 | pé na mesa | 5 / 30% |
| reducer_82 **ou** 77 **ou** 72 | 1 | plano | 100% |

Maior peça: 199 × 115 × 117 mm (metade do corpo). Camada 0,2 mm, bico 0,4 mm.

## O que comprar
- **Espelhos de primeira superfície**, vidro 2 mm: 3 painéis de 156 × 102 mm → 2 externos de 125 × 102 e 2 internos de 68 × 102.
- Rod clamp com rosca 1/4"-20 (15 mm LWS ou 19 mm studio) + 1 parafuso 1/4"-20 × 16–20 mm.
- M3: 4 × 8 cabeça chata · 8 × 8 · 4 × 10 · 2 × 16 · 6 × 20 cabeça abaulada · 2 recartilhados × 12 · 12 porcas.
- Veludo adesivo preto (A3). Opcional: EVA 5 mm para vedar a lente, filtros de 100 mm, motor 0.8 MOD.

## Montagem (resumo — o manual online tem ilustração e 3D de cada passo)
1. Unir as metades do corpo com a placa do piso (4 × M3 × 8 cabeça chata por dentro, porcas na placa).
2. Atrás da parede: espaçador, lábio, espaçador, rotor. 4 × M3 × 20 por dentro da caixa, rosqueando no rotor.
3. Fechar o estator em volta do flange cônico do rotor (2 × M3 × 16 + porcas); rod clamp no pé; anel redutor atrás.
4. Veludo no piso, paredes, tampas e painel frontal.
5. Quadros externos: porca M3 na aba, vidro pela frente com a face espelhada para o lado da aba, M3 × 8 retentor; furo de trás no pino do piso.
6. Gaveta do V: vidros nas ranhuras (faces para fora), inner_top pousado; entra pela frente; 2 × M3 × 8 por baixo.
7. Tampas (4 × M3 × 10 nos pilares, 2 × M3 × 20 até os postes da gaveta), tira de união (4 × M3 × 8 + porcas), pinos de pivô.
8. Cursores na fenda + recartilhados M3 × 12 até a porca da aba.

## Uso
- Full frame: 85 mm ou mais. APS-C / Super 35: 50 mm ou mais. Diafragma aberto esconde a emenda do V.
- Escala (os dois cursores) → distância em que as vistas coincidem: +0,5 → 5,3 m · +1 → 2,6 m · +1,5 → 1,7 m · +2 → 1,2 m · +3 → 0,8 m · +4 → 0,56 m · +8 → 0,23 m.
- Os rods não podem passar da parede traseira da caixa (ela gira 360°).

## Parâmetros que você provavelmente vai querer mudar
`GLASS_T` (espessura do vidro), `MIR_H` (altura do vidro), `PORT_D` (abertura da lente),
`stator_bottom(drop, holes, tab_hw)` (altura do pé e furos para o seu rig), `reducer_ring(d)`.

Projeto independente, sem afiliação com a ÉCLAT. Princípio óptico do Stereax (c. 1950).
