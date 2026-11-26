# Stemirax DIY — manual interativo (revisão 3)

Réplica imprimível em 3D, não oficial, do conceito do Stemirax (ÉCLAT Lens Tools): periscópio duplo de 4 espelhos de primeira superfície que sobrepõe duas vistas do mesmo assunto direto na câmera.

Site: https://stemirax-diy.vercel.app

## O que tem aqui

- `index.html`, `app.js`, `styles.css` — manual em site estático (three.js via CDN, sem build).
- `stemirax.glb`, `nodes.json`, `parts.json`, `meta.json` — modelo 3D e dados que o site lê.
- `stl/` — 21 arquivos STL já na orientação de impressão.
- `img/` — renders de cada peça, da orientação de impressão e dos passos de montagem.
- `stemirax_diy_completo.zip` — pacote completo para download (STL + fonte + README + GLB + imagens).
- `source/` — fonte paramétrica e ferramentas:
  - `stemirax_diy.py` — modelo em CadQuery (gera os STL).
  - `trace2d.py` — traçado de raios 2D (vinheta e distância de convergência).
  - `check_interference.py` — checagem de interferência entre peças em −4°, 0° e +8°.
  - `export_site.py`, `make_zip.py`, `raster.py` — geração do GLB, JSON, imagens e ZIP.

## Números da revisão 3

- 21 peças impressas, ≈ 750 g de filamento, ≈ 60 h de impressão.
- Caixa montada 397 × 115 × 120 mm, base estéreo 187 mm.
- Espelhos: 2 × 125 × 102 mm (externos) e 2 × 68 × 102 mm (internos), 2 mm, primeira superfície.
- Convergência ajustável de −4° a +8° por espelho externo.

## Estado

Verificado em CAD (sólidos únicos, sem interferência entre peças, óptica simulada). **Ainda não foi impresso nem testado fisicamente** — imprima primeiro o cartão de teste de folgas indicado no manual.

## Regerar

```
cd source
python3 stemirax_diy.py        # STL em out/
python3 check_interference.py
python3 trace2d.py
```

Requer Python 3 com `cadquery`, `trimesh` e `numpy`. Os caminhos de saída de `export_site.py` e `make_zip.py` estão fixos no ambiente em que foram gerados; ajuste antes de usar.
