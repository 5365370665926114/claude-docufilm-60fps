# Claude DocuFilm 60 FPS

**Kit cloud-first para produzir documentários explicativos em motion graphics com agentes de IA e renderização em nuvem — 1920×1080, 60 FPS.**

Este repositório reúne a direção de arte extraída dos dois vídeos de referência enviados, um contrato de trabalho para o Claude, um template HyperFrames, componentes SVG/GSAP iniciais, scripts de instalação e renderização no Windows, e um catálogo de dependências de código, edição, áudio, SFX, mapas e fontes visuais.

> **Comece por `CLAUDE.md`.** Use Claude Web ou outro agente conectado ao repositório para preparar o episódio. A renderização pesada deve rodar separadamente pelo GitHub Actions, não depender da sandbox do agente.

## O que já está dentro

- Os dois MP4 de referência enviados nesta conversa, guardados em `references/source-videos/`.
- Dez contact sheets (cinco por referência) em `references/contact-sheets/` para inspeção rápida.
- `docs/REFERENCE_ANALYSIS.md`: propriedades técnicas observadas e análise visual.
- `docs/STYLE_GUIDE.md` e `config/visual-style.json`: regras para manter a aparência consistente.
- `CLAUDE.md` e skills locais em `.claude/skills/` para orientar análise, produção, cenas, áudio e revisão.
- `project-template/`: composição HyperFrames de demonstração com cena de diagrama animado.
- Sistema de busca/download de imagens documentais (`scripts/media_assets.py`) com Wikimedia Commons, Library of Congress, Openverse e NASA; cria contact sheets, exige aprovação, salva sidecars de direitos e gera créditos.
- Scripts PowerShell para diagnóstico, instalação de skills, dependências de imagem, render 60 FPS, validação, concatenação e publicação privada no GitHub.
- `package.json` com GSAP, D3 e Rough.js para expandir a biblioteca de componentes.
- Catálogo de projetos upstream e licenças em `docs/UPSTREAM_REPOSITORIES.md` e `docs/ASSET_AND_LICENSE_POLICY.md`.

## Fluxo recomendado — agente na nuvem + render cloud\n\n1. Peça ao agente de IA para criar o episódio em `episodes/<slug>/`, com capítulos HyperFrames independentes.\n2. Envie os arquivos do episódio para uma branch do repositório. Não envie MP4s renderizados.\n3. No GitHub, abra **Actions → Cloud render → Run workflow**, selecione a branch e informe a pasta do episódio (por exemplo `episodes/comunismo-5-minutos`).\n4. Escolha `standard` para iteração ou `high` para a versão final. O workflow reaproveita capítulos sem alterações e publica os MP4s como artifact para download.\n\nDetalhes e comandos: [`docs/CLOUD_RENDERING.md`](docs/CLOUD_RENDERING.md). O agente prepara roteiro, cenas e código; o runner cloud separado executa o HyperFrames, Chrome e FFmpeg.\n\n## Instalação opcional — Windows 10/11

Pré-requisitos recomendados:

- Node.js **22.19+**.
- Git.
- FFmpeg + ffprobe no `PATH`.
- Python **3.10+** (usado pelo pipeline de sound design).
- Claude Code instalado e autenticado.

Abra PowerShell nesta pasta:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\scripts\bootstrap.ps1
```

O bootstrap verifica as ferramentas, instala GSAP/D3/Rough.js, instala Pillow para contact sheets/preparação de imagens e oferece a instalação das skills upstream. O processo pede confirmação quando necessário. O uso do HyperFrames não requer GPU dedicada, mas exportar 1080p/60 FPS em episódios longos pode demorar em CPUs antigas; mantenha `-Workers 1` no primeiro teste.

## Publicar como repositório GitHub privado

O repositório remoto ainda não foi criado nesta sessão. A integração GitHub disponível permite trabalhar em repositórios existentes, mas não expõe a criação de um novo repositório; por isso, o script abaixo cria o remoto diretamente na sua conta depois da autenticação.

O pacote local já está pronto. Para criar o repositório remoto na sua conta, instale o [GitHub CLI](https://cli.github.com/), autentique com `gh auth login` e rode:

```powershell
.\scripts\publish-to-github.ps1
```

O script cria `claude-docufilm-60fps` como **privado** e envia o conteúdo, inclusive os dois vídeos de referência. Ao terminar, imprime a URL do novo repositório. Não mude para público sem confirmar que você tem direito de redistribuir esses vídeos.

## Como pedir um episódio

No seu agente de IA, com acesso ao repositório:

```text
Leia CLAUDE.md e todos os documentos que ele referencia. Analise as referências locais.
Crie um episódio documental sobre [TEMA], com [DURAÇÃO] minutos, usando apenas
fontes verificadas. Faça STORYLINES.md, SCRIPT.md, FACT-CHECK.md e STORYBOARD.md.
Não renderize o episódio inteiro ainda: primeiro entregue o storyboard e um capítulo
piloto de 30–60 segundos em 1920×1080 a 60 FPS para revisão.
```

Depois da aprovação, peça a produção por capítulos. O sistema de imagens está descrito em `docs/IMAGE_ACQUISITION.md`: Claude escreve `ASSET-REQUESTS.json`, busca candidatos, gera contact sheets, você/Claude revisa a página original, e apenas os itens aprovados são baixados com registro de origem/licença. O fluxo completo está em `docs/PRODUCTION_PIPELINE.md`.

## Renderização

Cada capítulo deve ser uma composição/projeto independente ou renderizável isoladamente. A saída final usa 60 FPS explicitamente:

```powershell
.\scripts\render-60fps.ps1 -ProjectPath .\episodes\meu-episodio\chapters\01
```

Para juntar capítulos já validados:

```powershell
.\scripts\concat-chapters.ps1 -InputDirectory .\episodes\meu-episodio\renders -OutputFile .\episodes\meu-episodio\final.mp4
```

O script valida 1920×1080 e 60 FPS. Não converte magicamente movimentos de um vídeo-fonte de 30 FPS em movimento real de 60 FPS: as animações vetoriais novas são desenhadas diretamente na cadência de 60 FPS.

## Estrutura

```text
.claude/skills/          Skills locais deste projeto
assets/audio/            Espaço para áudio próprio e efeitos aprovados
assets/footage/          Arquivos históricos e B-roll com registro de fonte/licença
assets/images/           Imagens documentais baixadas, metadados e registro de direitos
assets/maps/             Mapas e dados geográficos
config/                  Defaults técnicos e identidade visual
 docs/                   Guias de produção, estilo, upstream e licenças
episodes/                Projetos de episódios
project-template/        Composição de exemplo HyperFrames
references/              Vídeos e contact sheets enviados pelo usuário
scripts/                 Automação PowerShell/Python, busca de imagens e testes
```

## Importante sobre direitos autorais

Os vídeos de referência são material fornecido pelo usuário e foram incluídos apenas para análise local. **Não publique este repositório publicamente com esses vídeos sem possuir os direitos necessários.** O script `publish-to-github.ps1` cria um repositório **privado** por padrão.

O kit não redistribui música nem arquivos do Mixkit/Pixabay. A skill de SFX upstream `Barty-Bart/motion-graphics` possui arquivos CC0 próprios e baixa itens Mixkit permitidos apenas no projeto em tempo de execução; consulte as licenças atuais antes de publicar. Cada foto, documento, vídeo, som ou mapa usado em um episódio deve ter registro próprio. O módulo de imagens é um pesquisador/download manager, não um mecanismo de autorização legal: Openverse avisa que os dados de licença podem estar incorretos, e LOC/NASA exigem leitura da ficha individual quando a licença não é explícita.

## Limites honestos

- O repositório é um **orquestrador e template de produção**, não uma cópia integral de todos os projetos upstream. As dependências mantêm suas licenças e são instaladas a partir dos repositórios oficiais.
- HyperFrames é o motor principal escolhido para evitar manter duas pipelines concorrentes. Remotion, Manim e Explainroo aparecem como alternativas opcionais, não como dependências obrigatórias.
- O template incluído é um ponto de partida técnico; Claude deve validar a estrutura com `hyperframes lint`, `check` e `snapshot` antes de renderizar.
