# Análise da referência visual primária

## Material analisado

O ZIP Diplomata_Guerra_Fria contém quatro folhas de storyboard com 10 cenas cada (40 quadros planejados), 40 frames de referência em 1920×1080, descrições detalhadas de cenas, poses originais do personagem e código Python que demonstra a construção visual.

Arquivos principais no pacote:
- 01_storyboards/: quatro sequências de storyboard.
- 02_frames/: 40 frames finais de referência.
- 03_descricao_das_cenas/descricao_cenas.md: movimento, ritmo, transições e ideias de som.
- 04_personagem_referencia/: personagem original e poses.
- 05_codigo_fonte/: implementação visual demonstrativa e tokens de cor.

## Identidade observada

- Fundo azul-marinho quase preto, grade técnica fina e halo azul localizado.
- Etiquetas ciano em caixa alta e espaçamento amplo.
- Números hero amarelos grandes, headline branca e texto auxiliar curto.
- Vermelho vivo para tensão, alvo, conflito e pontos críticos.
- Azul/ciano para rotas, mapas, dados e conectores.
- Composições com alvo circular, mapas, timelines, diagramas, ícones e elementos de evidência.
- Personagem recorrente com recorte escuro e contorno vermelho, sempre baseado nas poses fornecidas.
- Motion com revelação de linhas, preenchimento de mapas, contador, parallax e câmera suave.

## Tokens extraídos do código de referência

| Token | Hex | Uso |
|---|---|---|
| Navy | #040916 | canvas |
| Cyan | #46E1FF | etiquetas/rotas/destaques |
| Blue | #468CFF | mapas/conexões |
| White | #EEF4FF | títulos e dados |
| Yellow | #FFCE40 | número hero/foco |
| Red | #FF4854 | tensão e risco |
| Muted | #6E87AA | texto/contexto secundário |
| Deep blue | #1C3054 | painéis e linhas inativas |

O código de referência usa grade de 60 px, fonte Inter, supersampling de 2× e pequenos brilhos em elementos ativos. O visual lock documenta como traduzir esses elementos para composições HyperFrames determinísticas.

## Movimento observado / descrito

- Entradas com easing de saída, normalmente 18–24 frames.
- Stagger de aproximadamente 6–10 frames.
- Drift de câmera de aproximadamente 2–4%.
- Parallax sugerido: fundo 0,3×, gráficos 1× e personagem 1,3×.
- Pulso sutil de elementos de acento em ciclos próximos de 2 segundos.
- Planos curtos e variados, em muitos casos entre 4 e 8 segundos.
- Revelação por desenho de linha, preenchimento, mapa, zoom e match cut motivado pela narrativa.

Esses números são diretrizes do pacote de referência, não leis rígidas. Ajustar a duração e o movimento conforme a locução.

## Integridade factual

As descrições e os valores do exemplo de Guerra Fria são material de demonstração e contêm aproximações. Eles não são uma fonte documental. Não copiar números, datas, citações, mapas ou alegações sem pesquisa independente e fact-check rastreável.

## Referências antigas

Os dois vídeos analisados anteriormente continuam úteis como referência secundária de ritmo documental e explicação visual. Não devem sobrepor a paleta, a hierarquia tipográfica ou a linguagem composicional do novo pacote Diplomata.

## Conclusão

A referência primária deste projeto passa a ser o pacote Diplomata_Guerra_Fria, interpretado pelo docs/DIPLOMATA_VISUAL_LOCK.md e config/visual-style.json. A meta é igualar a identidade e o ritmo, com layouts mais variados quando o conteúdo exigir, e elevar o controle técnico por auditoria automática e revisão humana das folhas de contato.
