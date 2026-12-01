Leia CLAUDE.md e docs/DIPLOMATA_VISUAL_LOCK.md primeiro. Use o pacote de referência Diplomata_Guerra_Fria enviado pelo usuário como AUTORIDADE VISUAL PRIMÁRIA: fundo navy com grade sutil, etiqueta ciano, número hero amarelo quando fizer sentido, headline branca, vermelho para tensão, mapas/diagramas/linhas de tempo e personagem somente nas poses originais aprovadas quando o tema for apropriado.

Não copie a narrativa, dados, datas ou números aproximados do exemplo de Guerra Fria. Eles são referência de design, não fonte factual. Use o roteiro que o usuário colar como base narrativa; preserve seu sentido e sinalize qualquer correção factual. Pesquise e registre fontes no FACT-CHECK.md.

Crie o episódio em episodes/<slug>/, dividido em capítulos HyperFrames independentes, 1920×1080, 16:9 e 60 FPS reais. Use layouts variados, motion gráfico vetorial, animação determinística e texto em SVG/HTML (nunca texto embutido em imagem).

Antes da produção completa, crie um piloto de 30–60 segundos. Rode HyperFrames check --json --snapshots --at-transitions --frame-check --safe-zone standard; browserSkipped=true é falha. Rode hyperframes snapshot --review --json e gere review-beats.jpg, review-seam-*.jpg e review-phone.jpg. Inspecione as folhas e corrija todos os erros de clipping, sobreposição, flicker, mapa, texto, personagem e transição. Não declare o visual aprovado só porque o comando terminou.

Siga CLAUDE.md para fontes, assets, licenças, áudio, render cloud e entrega. Não publicar até o MP4 final ser revisado por uma pessoa.
