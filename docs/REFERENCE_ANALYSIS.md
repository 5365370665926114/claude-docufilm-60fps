# Análise dos dois vídeos de referência

## Dados técnicos dos arquivos recebidos

| Referência | Arquivo recebido | Duração | Resolução | FPS real do arquivo | Vídeo | Áudio |
|---|---|---:|---:|---:|---|---|
| 01 | `videoplayback (1).mp4` | 21:40,18 | 640×360 | 30 | H.264 | AAC, 44,1 kHz, estéreo |
| 02 | `videoplayback.mp4` | 24:15,73 | 640×360 | 30 | H.264 | AAC, 44,1 kHz, estéreo |

Os dois arquivos de origem foram medidos com `ffprobe`. O projeto novo é configurado para 1920×1080 a 60 FPS. A referência visual não implica que o arquivo original tenha 60 FPS.

## Referência 01 — linguagem visual observada

- Fundo predominantemente preto/carvão, com pequenos halos e vinheta azul-marinho atrás de elementos importantes.
- Cards técnicos com bordas finas e discretas, cantos levemente arredondados e conteúdo visual centralizado.
- Ícones e figuras humanas esquemáticas em traço branco/cinza, com detalhes mínimos.
- Azul/ciano para percentuais, contagens, destaques de dados e elementos que precisam ser lidos primeiro.
- Amarelo/âmbar para interrogação, número de pergunta, alerta ou ponto de atenção.
- Grupos de pictogramas e pontos para representar população/amostras; mapas e regiões com pontos.
- Diagramas em sequência, comparações entre grupos e linhas horizontais que conectam etapas.
- Animação didática: desenhar contorno, revelar ícone, preencher pontos, contar valores e mover foco para uma área específica.
- Fotografias reais aparecem de forma pontual, em vez de dominar a montagem: há um recorte de apresentador sobre o fundo escuro (aprox. 02:12), uma imagem de edifício emoldurada (aprox. 03:00) e retrato/ícone fotográfico associado a Norberto Bobbio com bandeira (aprox. 04:12). Esses casos justificam um fluxo de busca de fotografias e recortes transparentes, mantendo o motion design como elemento dominante.

## Referência 02 — linguagem visual observada

- Mantém o fundo escuro, os contornos luminosos e a composição central da referência 01.
- Azul/ciano continua presente; verde é usado para validação, integridade, proteção ou estado positivo.
- Vermelho marca falha, risco ou condição negativa; amarelo marca data, atenção ou dúvida.
- Elementos recorrentes: mapa pontilhado, teclado/urna, telas, documentos, escudos, sinais de validação, balanças e conectores.
- A amostragem observada depende muito mais de desenhos vetoriais e diagramas do que de fotografias. Imagens reais devem ser pontuais e ligadas a uma evidência concreta, sem virar uma sequência genérica de stock footage.
- O conteúdo costuma evoluir por comparação e transformação: um objeto vira outro, um resultado é ampliado, uma sequência é ligada por setas ou linhas.
- Números e pequenos labels são parte da composição; evitar títulos enormes que transformem tudo em slides.

## Síntese: o que copiar como técnica, não como conteúdo

1. Fundo escuro com bastante respiro.
2. Formas vetoriais de contorno fino.
3. Brilho sutil, baixo contraste no halo e cores de dados bem hierarquizadas.
4. Ícones, mapas, pictogramas, cards, conectores, gráficos e cronologias.
5. Animação progressiva dos traços e dos dados; zoom/pan suaves.
6. Uma cena explica uma unidade de raciocínio; cenas consecutivas transformam o mesmo objeto ou conduzem o olhar.
7. Usar fotos/recortes reais somente quando a narração precisar de uma pessoa, lugar, objeto ou registro visual identificável; manter o restante como desenho vetorial.
8. Manter o áudio sóbrio; os vídeos recebidos não foram usados para inferir uma biblioteca de música/SFX específica.

## Contact sheets

Abra `references/contact-sheets/`. Cada folha tem amostras ao longo do vídeo, com timecodes. Para investigação detalhada, extraia frames adicionais diretamente dos MP4, sobretudo em transições complexas.
