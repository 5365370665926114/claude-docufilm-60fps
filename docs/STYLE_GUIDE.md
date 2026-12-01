# Guia visual — Diplomata cinematográfico

A referência primária é docs/DIPLOMATA_VISUAL_LOCK.md. Em caso de conflito com guias antigos, prevalecem o visual lock e config/visual-style.json.

## Canvas e paleta

- 1920×1080, 16:9, 60 FPS.
- Fundo #040916 com grade ancorada de 60 px, baixa opacidade e halo azul local.
- Ciano #46E1FF; azul #468CFF; branco #EEF4FF; amarelo #FFCE40; vermelho #FF4854; secundários #6E87AA e #1C3054.
- Inter em títulos, etiquetas e dados. Tipos grandes e curtos; no máximo duas famílias.

## Gramática de composição

A etiqueta ciano no alto, o número hero amarelo, o título branco e a frase curta formam uma opção recorrente — não um template rígido. À direita ou no centro, escolher um mapa, alvo, retrato autorizado, gráfico, cronologia, diagrama ou objeto que responda ao que está sendo narrado.

Não usar três cards como composição padrão. Não criar slides de apresentação. Cada cena tem uma afirmação visual, um ponto focal e espaço negativo. Misturar layouts de acordo com o conteúdo.

## Luz e desenho

Grid fino; halos locais; contornos claros; vermelho reservado para tensão; amarelo para foco; ciano/azul para dados e conexões. Brilho sutil, sem transformar todos os elementos em tubos neon. Poeira fixa ou seeded; nenhum aleatório não determinístico.

## Personagem

Apenas poses originais fornecidas, sem redesenho facial, lip-sync, deformação ou geração de novos ângulos. Movimento uniforme, escala e parallax moderados. O personagem é opcional em temas que não pertencem à linha editorial do Diplomata.

## Animação

Entradas 18–24 frames, stagger 6–10 frames, camera drift 2–4%, parallax de fundo 0,3×, gráfico 1× e personagem 1,3×. Use desenho de linhas, preenchimento gradual de mapas, contadores verificados, timelines e match cuts narrativos. Movimento deve comunicar, não preencher tempo.

## QA visual

Sempre gerar e revisar review-beats.jpg, review-seam-*.jpg e review-phone.jpg. Rodar check com browser, frame-check, safe-zone standard e amostragem de transições. Corrigir warnings de legibilidade e todos os erros de layout/runtime. Ver o MP4 completo antes da publicação. Verifique docs/DIPLOMATA_VISUAL_LOCK.md para proibições e critérios completos.
