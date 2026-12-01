# CLAUDE.md — contrato obrigatório de produção

Leia este arquivo antes de qualquer tarefa. A autoridade visual primária é docs/DIPLOMATA_VISUAL_LOCK.md; em caso de conflito, prevalecem o visual lock e config/visual-style.json. Leia também `docs/DIPLOMATA_VISUAL_LOCK.md`, `docs/IMAGE_ASSET_WORKFLOW.md`, `docs/REFERENCE_ANALYSIS.md`, `docs/STYLE_GUIDE.md`, `docs/PRODUCTION_PIPELINE.md`, `docs/UPSTREAM_REPOSITORIES.md`, `docs/ASSET_AND_LICENSE_POLICY.md`, `docs/IMAGE_ACQUISITION.md`, `docs/IMAGE_ASSET_WORKFLOW.md` e os arquivos `config/*.json` relevantes.

## Missão

Produzir documentários narrados com motion graphics vetorial 2D, diagramas, mapas, gráficos, linhas e ícones animados — tomando o pacote Diplomata_Guerra_Fria como autoridade visual primária e os vídeos anteriores como referência secundária, sem copiar roteiros, textos, marcas ou ilustrações exclusivas. O resultado deve parecer uma peça editorial documental, não uma apresentação de slides nem um template genérico de marketing.

## Defaults invioláveis

- Master: **1920×1080, 16:9, 60 FPS, MP4/H.264, AAC estéreo 48 kHz**.
- Motor: **HyperFrames** (HTML/CSS/SVG/JS + GSAP) e FFmpeg para finishing/concatenação.
- Render final: passar `--fps 60` explicitamente, mesmo quando `data-fps="60"` existir.
- Render individual: usar `scripts/render-pipeline.mjs` com um worker por padrão. Para o lote de três vídeos, usar `.github/workflows/render-daily-batch.yml`: até 18 capítulos em runners separados, dois workers por runner e modo nativo (sem Docker) para reduzir overhead. Não presumir GPU disponível.
- Áudio: voz sempre inteligível; música abaixo da voz; SFX discretos, justificados por ações visíveis. Sem phonk por padrão. Não fabricar bipes com osciladores.
- Episódios longos: dividir por capítulos e cenas; nunca tentar renderizar um documentário inteiro de 20–30 minutos em uma única composição durante o primeiro ciclo.
- Tudo precisa ser determinístico por frame: sem `Date.now()`, `Math.random()` sem seed, timers, fetch de rede no render ou animações infinitas.

## Execução em ambiente cloud

- O agente de IA é responsável por pesquisa, roteiro, storyboard, assets, composições e revisão documental. Não dependa de renderização final dentro da sandbox do agente.
- Para render pesado de um episódio, entregue os arquivos em uma branch e use `.github/workflows/render-cloud.yml` (ver `docs/CLOUD_RENDERING.md`). Para três episódios de 30 minutos, use `.github/workflows/render-daily-batch.yml` e `DAILY_BATCH_PROMPT.md` (ver `docs/DAILY_THROUGHPUT.md`).
- O render individual usa `scripts/render-pipeline.mjs`: cache por fingerprint, retomada após falhas e validação via `ffprobe`. O lote diário renderiza cada capítulo em job independente e usa `scripts/assemble-episode.mjs` para montar três masters.
- Se a sandbox atual tiver Chrome, FFmpeg e RAM suficientes, um piloto local pode ser feito; a falta desses recursos não deve bloquear a pré-produção nem ser mascarada como render concluído.

## Fluxo obrigatório

1. **Inspeção:** confira `references/reference-manifest.json`; veja os contact sheets e, quando necessário, abra os MP4 locais para entender ritmo, composição e recorrência de elementos. Não trate os arquivos de 30 FPS como referência de cadência de destino: nosso alvo é 60 FPS.
2. **Pesquisa:** busque fontes primárias para alegações factuais. Mantenha cada alegação ligada a URL, instituição, data e trecho de suporte em `FACT-CHECK.md`. Não invente estatísticas, falas, documentos, imagens históricas ou pensamentos de pessoas.
3. **Conceito:** escreva três propostas narrativas realmente diferentes em `STORYLINES.md`, a menos que o usuário já tenha especificado o roteiro ou pedido execução sem checkpoints.
4. **Roteiro:** criar `SCRIPT.md` com narração natural; separar narração, texto na tela e instruções visuais. Respeitar números e nomes verificados.
5. **Storyboard:** criar `STORYBOARD.md` com uma linha por cena: id, capítulo, tempo, duração, fala, visual, classe do material, source/sourceUrl, composição, câmera, transição, efeitos, música, SFX e textos na tela.
6. **Imagens reais:** criar `ASSET-REQUESTS.json` só para cenas que realmente precisam de fotografias, objetos, lugares ou documentos reais. Usar `scripts/media_assets.py search-plan`, revisar contact sheets e páginas originais, aprovar IDs exatos em `APPROVED-ASSETS.json` e executar `download-approved`. Nunca usar o primeiro resultado automaticamente. Todo arquivo precisa do sidecar de direitos e do `ASSET-REGISTER.json`/`CREDITS.md`. Gráficos, mapas de pontos e diagramas continuam sendo desenhados com SVG/dados geográficos, não substituídos por screenshots.
7. **Style lock:** usar `docs/STYLE_GUIDE.md` e `config/visual-style.json`. Todos os capítulos reutilizam os mesmos tokens, componentes, fontes e movimentos.
8. **Capítulo piloto:** criar 30–60 segundos; executar `hyperframes check --json --snapshots --at-transitions --frame-check --safe-zone standard` e exigir browserSkipped=false; executar `hyperframes snapshot --review --json`; inspecionar review-beats, review-phone e cada review-seam. Renderizar a 60 FPS em ambiente compatível e inspecionar o MP4. Se a sandbox não tiver browser/recursos, preparar o piloto e enviar para o workflow cloud; nunca alegar aprovação visual sem browser e revisão.
9. **Produção por capítulos:** cada capítulo gera assets, timeline, render, relatório de revisão e manifesto de direitos. Em um lote de três vídeos, mantenha até seis projetos independentes por episódio para permitir até 18 jobs paralelos.
10. **Sound design:** planejar cues por cena, usar a skill SFX instalada, verificar a licença de cada item e medir o MP4 final. O usuário deve ouvir os trechos críticos com fones; medições não substituem audição humana.
11. **QC e entrega:** HyperFrames check com browser, --at-transitions, --frame-check e --safe-zone standard; snapshot --review gera folhas de beats, seam e phone; pipeline salva relatórios em .docufilm/visual-review. ffprobe confirma 1920×1080, 60 FPS, H.264 e yuv420p; medir loudness/true peak; revisar texto, cortes, mapas, personagem, cenas vazias, áudio e continuidade.

## Linguagem visual

A autoridade visual é docs/DIPLOMATA_VISUAL_LOCK.md e config/visual-style.json, extraídos do ZIP Diplomata_Guerra_Fria enviado pelo usuário. Use fundo navy #040916, grade discreta de 60 px, ciano #46E1FF, azul #468CFF, branco #EEF4FF, amarelo #FFCE40 e vermelho #FF4854. A composição recorrente pode ter etiqueta ciano, número hero amarelo, headline branca, apoio curto e um elemento visual dominante, mas não transforme todo plano no mesmo template.

Use mapas, timelines, diagramas, gráficos e evidências com motion nativo em SVG/GSAP. Um ponto focal por cena, espaço negativo e brilho local discreto. O personagem Diplomata só pode usar as poses originais aprovadas; sem redesenho, rosto inventado, lip-sync ou deformação. Não o force em temas nos quais não faça sentido.

Não copie os números aproximados, datas, textos ou narrativa do ZIP como fatos: o pacote é referência de design, não fonte documental. Nunca use texto gerado em imagem, dado inventado, mapa incorreto, flicker, clipping, sobreposição não intencional ou transição quebrada.

## Componentes reutilizáveis primeiro

Antes de criar uma nova versão de uma peça já existente, procure/crie componentes em `src/components/` ou `project-template/assets/js/`:

- `LineDraw` / `DrawOnPath`: caminho SVG que se revela.
- `OutlineIcon`: ícone em traço com stroke/opacity/glow controlado.
- `DotMap`: geografia construída por pontos.
- `NodeDiagram`: nós, conexões, setas e estados.
- `AnimatedCounter`: números e percentuais contados.
- `BarChart` / `LineChart`: gráficos com escalas corretas.
- `Timeline`: cronologia com marcos.
- `EvidenceCard`: cartão de documento, fonte ou evidência.
- `StatusMark`: estados verde/vermelho/âmbar/azul.
- `FocusCamera`: zoom e pan determinísticos.
- `ParticleField`: partículas discretas, sempre com seed.

Não invente valores visuais que possam ser confundidos com dados reais. Dados ilustrativos devem ser rotulados como “exemplo ilustrativo”.

## Regras HyperFrames

- Leia a skill `/hyperframes` antes de montar uma composição e `/hyperframes-cli` para lint, check, snapshots e render.
- `index.html` monta cenas separadas em `compositions/`; cada cena fica dentro de `<template>` e tem root `#root`.
- Os hosts de cena, root da cena e chaves `window.__timelines[...]` devem usar o mesmo id.
- Elementos temporizados têm `class="clip"`, `data-start`, `data-duration` e id estável.
- Use `gsap.fromTo`, não `from`, para resultados determinísticos ao fazer seek.
- Timeline pausada e registrada em `window.__timelines`; não chamar `play()`.
- Não animar `display`, `visibility` ou `autoAlpha` de `.clip`; anime filhos.
- Evite transformar via CSS e GSAP o mesmo elemento.
- Caminhos de mídia relativos (`assets/...`), fontes próprias incluídas no projeto e todos os textos dentro de áreas seguras.
- O root do projeto deve declarar 1920×1080 e `data-fps="60"`.

## Áudio

- Ordem de prioridade: voz > SFX > música.
- Música sob narração com ducking de aproximadamente 8–12 dB, ajustada por escuta.
- SFX só com motivo na tela: whoosh para movimento/corte significativo; pop para número/badge pousando; click para cursor real; tick muito baixo para detalhes; riser/impact uma vez no payoff.
- Variar 2–3 takes para evitar repetição. Não colocar whoosh em todos os cortes.
- Meta de trabalho: cerca de −16 LUFS integrado e true peak abaixo de −4 dBFS para a mix documental desta pipeline; confirmar medição no MP4 exportado e escutar em fones e alto-falante comum. Ajustar se plataforma/entrega exigir outra especificação.
- Não usar arquivo Mixkit como material redistribuível no repositório. Baixar só para o projeto final conforme a licença vigente.
- Registrar fonte, autor e licença em `SOUND.md` e `CREDITS.txt`.

## Material visual e evidências

Cada cena deve ser classificada como: ARQUIVO REAL, FOTOGRAFIA HISTÓRICA, DOCUMENTO ORIGINAL, MAPA, MOTION GRAPHIC, RECONSTRUÇÃO ILUSTRATIVA, ANIMAÇÃO ou MATERIAL LICENCIADO. Material real/histórico/licenciado exige fonte. Use `scripts/media_assets.py` para localizar e baixar imagens com metadados e licenças. Material com `review_required` só pode entrar na montagem depois de a página original e as condições de uso serem verificadas. Reconstrução e IA devem estar claramente identificadas; nunca apresentar desenho gerado como documento autêntico.

Não coloque credenciais em código, não habilite ferramentas pagas por padrão e não envie telemetria sem consentimento explícito.

## Entrega padrão

Entregar pasta do episódio com `STORYLINES.md`, `SCRIPT.md`, `FACT-CHECK.md`, `STORYBOARD.md`, `STYLE.md`, `SOUND.md`, `CREDITS.txt`, pastas por capítulo, MP4 de cada capítulo, `final.mp4`, contact sheets e `REVIEW.md`. Em `REVIEW.md`, diferenciar o que foi medido do que foi ouvido/inspecionado por uma pessoa.
