Leia `CLAUDE.md` e todos os documentos citados. Analise os dois vídeos locais em `references/` e use o estilo extraído como identidade visual: documentário escuro, traços vetoriais finos, diagramas, mapas pontilhados, ícones lineares, gráficos e fotografias reais pontuais quando a narração exigir evidência visual.

O alvo técnico é 1920×1080, 16:9, 60 FPS, MP4/H.264, áudio AAC 48 kHz. Use HyperFrames + GSAP + FFmpeg, renderização por capítulos e revisão com contact sheets. Não produza um slideshow.

Antes de construir as cenas, faça roteiro e storyboard com fatos rastreáveis. Depois crie `ASSET-REQUESTS.json` apenas para cenas que realmente precisem de fotografia histórica, retrato, lugar, objeto, máquina ou documento original. Use o sistema local `scripts/media_assets.py` para pesquisar Wikimedia Commons, Library of Congress, Openverse e NASA. Inspecione as folhas de contato e páginas originais, selecione apenas imagens factualmente apropriadas e com direitos documentados, baixe com sidecars e gere `ASSET-REGISTER.json`/`CREDITS.md`. Nunca trate uma thumbnail de busca ou uma imagem gerada como prova histórica.

Não renderize o episódio inteiro de uma vez. Comece com propostas narrativas, roteiro, fact-check, storyboard, pedidos de imagem, um piloto de 30–60 segundos a 60 FPS e sua revisão. Só então produza os capítulos.
