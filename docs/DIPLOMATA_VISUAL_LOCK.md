# Visual lock — referência Diplomata / Guerra Fria

Este documento é a autoridade visual primária do projeto. O pacote fornecido em ZIP contém quatro storyboards, 40 frames em 1920×1080, descrições de cenas, poses originais do personagem e código-fonte de demonstração. O objetivo é reproduzir a linguagem visual e a disciplina de movimento — não copiar os fatos, números, textos ou a narrativa de Guerra Fria.

## 1. Identidade visual obrigatória

- Tela 1920×1080, 16:9, 60 FPS reais.
- Fundo azul-marinho quase preto (#040916), com grade técnica discreta de 60 px e luminosidade baixa.
- Halos radiais azulados locais, atrás do elemento ativo; nunca um gradiente azul forte cobrindo toda a tela.
- Ciano brilhante (#46E1FF) para datas, pequenas etiquetas, rotas, contornos ativos e dados secundários.
- Azul vivo (#468CFF) para conexões, mapas e indicadores.
- Branco frio (#EEF4FF) para títulos, números secundários e texto principal.
- Amarelo (#FFCE40) para número hero, data ou informação central que deve ser percebida primeiro.
- Vermelho (#FF4854) para tensão, risco, conflito, alvo, ameaça ou ponto de ruptura.
- Azul-acinzentado (#6E87AA) e azul profundo (#1C3054) apenas para contexto e elementos inativos.
- Tipografia Inter ou equivalente sans-serif de alta legibilidade. Máximo de duas famílias tipográficas.

## 2. Composição

A referência frequentemente usa uma etiqueta ciano pequena e espaçada no topo; número grande amarelo; palavra ou headline branca; uma frase curta explicando o gancho; e um elemento visual dominante à direita ou no centro (mapa, planeta, alvo, diagrama, gráfico, linha temporal, documento ou personagem). Essa é uma gramática, não uma grade fixa: variar a composição segundo a informação narrada.

Uma cena deve comunicar uma ideia principal. Deixe espaço negativo, preserve margens seguras e faça títulos, labels e legendas caberem integralmente dentro de seus limites. Não transforme o vídeo em slides com caixas repetidas. Alterne mapas, linhas de tempo, diagramas, comparações, objetos em escala, infográficos, dados e evidências reais.

Os elementos mais importantes devem ser identificáveis mesmo em uma prévia de 360 px de largura. A referência é visualmente densa, mas o texto de apoio deve continuar curto e legível.

## 3. Grade, profundidade e luz

- Grade de 60 px, linhas finas e baixa opacidade, ancorada no canvas (não tremular nem se deslocar independentemente a cada frame).
- Poeira/estrelas apenas discretas, fixas e determinísticas; sem aleatoriedade sem seed.
- Halo ciano/azul de baixa intensidade atrás do foco principal.
- Brilho vermelho concentrado nos elementos de tensão e no personagem; nunca criar uma borda neon grossa ao redor de tudo.
- Contornos preferencialmente limpos, com espessura coerente e pontas/junções arredondadas.
- Elementos decorativos não podem competir com texto, mapa ou evidência.

## 4. Personagem Diplomata

Quando o episódio pertence à linha editorial que usa o Diplomata, o personagem deve ser tratado como asset de marca/host recorrente:
- Usar somente as poses originais fornecidas em 04_personagem_referencia e os recortes aprovados do pacote.
- Não redesenhar o rosto, inventar expressão, criar boca, fazer lip-sync, deformar proporções ou trocar a roupa.
- Preservar a silhueta, proporção, contorno vermelho e identidade entre cenas.
- Movimento permitido: posição, escala uniforme, leve rotação quando a pose permitir, opacidade, máscara e parallax moderado.
- Não espelhar uma pose se isso inverter detalhes com significado.
- Manter o personagem em uma camada própria, sem cobrir textos, mapas, rostos históricos ou evidências.
- Para outros temas ou canais sem relação com o Diplomata, não inserir o personagem à força. A identidade visual pode ser aplicada sem ele.

### Disponibilidade dos arquivos do personagem

O ZIP original foi analisado para definir este guia, mas suas imagens binárias/poses transparentes ainda não estão versionadas neste repositório. Antes de uma produção que precise mostrar o Diplomata, disponibilize o ZIP original ao agente de produção ou coloque a pasta descompactada em `references/Diplomata_Guerra_Fria/04_personagem_referencia/`. Confirme que as poses existem antes de referenciá-las no HTML. Se os arquivos não estiverem acessíveis, não invente nem gere um substituto: construa o plano sem o personagem até que os assets originais sejam fornecidos.

## 5. Movimento

- 60 FPS nativos para motion graphics; não simular 60 FPS duplicando quadros de 30 FPS.
- Entradas típicas de 18–24 frames, com stagger de 6–10 frames; ajustar pelo ritmo da fala.
- Drift de câmera de 2–4% em planos que comportem movimento; evitar zoom permanente e frenético.
- Parallax: fundo 0,3×, gráficos 1× e personagem 1,3×, sempre com deslocamentos pequenos e sem revelar bordas vazias.
- Pulso de acento a cada ~2 s apenas em detalhes que precisam chamar atenção; não pulsar toda a cena.
- Desenhar rotas, contornos, conectores e trajetórias progressivamente. Mapas devem revelar a região correta e preservar limites geográficos.
- Contadores só podem animar números verificados, com unidade e período corretos.
- Transições: match cut, wipe mascarado, revelação de mapa, movimento direcional, zoom suave e transformação visual motivada pela narração.
- Evitar cortes secos no meio de palavra, flicker, jitter, flashes, glitches gratuitos e whoosh em todo corte.

O pacote de referência recomenda tomadas de aproximadamente 4–8 s em vários momentos. Isso é orientação de ritmo, não uma duração fixa. Uma narração longa precisa de variedade real: mudar escala, elemento, perspectiva e informação, sem criar movimento vazio.

## 6. Texto e informação

- Texto é HTML/SVG renderizado, nunca texto gerado dentro de uma imagem.
- Quebras de linha deliberadas; nenhum caractere encostado na borda ou cortado.
- Títulos curtos, com hierarquia: etiqueta ciano, hero number/dado quando justificado, headline branca, apoio conciso.
- A informação deve estar escrita corretamente, sem números aleatórios ou decoração que pareça estatística.
- Mapas, datas, bandeiras, nomes, retratos e documentos precisam corresponder à alegação narrada.
- Texto em tela não substitui narração e não deve virar um parágrafo inteiro.

## 7. Precisão documental

O pacote de Guerra Fria é um guia visual, não uma fonte factual. Seus rascunhos, números, datas ou afirmações aproximadas não podem ser reutilizados como fatos sem verificação independente. Toda estatística, data, fronteira, citação e imagem histórica deve possuir fonte rastreável no projeto do episódio. Reconstrução ou imagem gerada deve ser identificada como tal; nunca apresentar ilustração como arquivo real.

## 8. Proibições visuais

Não publicar cenas com texto cortado/deformado, elementos sobrepostos sem intenção, personagem deformado, legenda ilegível, mapa incorreto, imagem histórica incompatível com a legenda, falhas de transparência, clipping, tremulação, mudança de posição de 1 px entre frames, objetos que surgem/desaparecem sem animação, quadros vazios, flashes, bordas do canvas expostas pelo parallax, transição quebrada ou gráficos com dados inventados.

## 9. QA obrigatório

Antes de renderizar, cada capítulo precisa passar por:

1. HyperFrames check com browser executado; browserSkipped=true é falha, não aprovação.
2. Auditoria de clipping, overflow, sobreposição, contraste, motion, console e requisições.
3. Captura HyperFrames snapshot --review gerando review-beats.jpg, review-seam-*.jpg e review-phone.jpg.
4. Revisão real das folhas de contato em tamanho normal e na escala de celular.
5. Conferência de todas as junções entre cenas, sem quadros vazios, flashes ou saltos.
6. ffprobe: 1920×1080, 60/1 FPS, H.264, yuv420p e duração esperada.
7. Revisão humana do MP4 final e do áudio antes da publicação.

O pipeline deve anexar os relatórios e folhas de contato como artifacts. Automação reduz defeitos, mas não substitui a aprovação humana do vídeo final.
