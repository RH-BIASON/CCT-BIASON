# Portal CCT MVP

MVP local inspirado nas telas coletadas do Portal CCT, com busca e importacao de instrumentos a partir do Mediador.

## Rodar localmente

### Modo rapido no Windows

1. Execute [start-portal-cct.cmd](C:/Users/lucasg/Desktop/portal-cct-mvp/start-portal-cct.cmd).
2. Abra [http://localhost:8085/](http://localhost:8085/).

### Modo estatico

Tambem e possivel abrir [index.html](C:/Users/lucasg/Desktop/portal-cct-mvp/index.html) direto no navegador, mas nesse modo a busca no Mediador fica desabilitada porque ela depende do backend local.

## Deploy no Render

Este projeto ja esta preparado para Render usando Docker.

Arquivos usados no deploy:

- [Dockerfile](C:/Users/lucasg/Desktop/portal-cct-mvp/Dockerfile)
- [render.yaml](C:/Users/lucasg/Desktop/portal-cct-mvp/render.yaml)
- [server.py](C:/Users/lucasg/Desktop/portal-cct-mvp/server.py)

Passo a passo:

1. Suba o conteudo desta pasta para a raiz de um repositorio no GitLab, GitHub ou Bitbucket.
2. No Render, escolha `New +` > `Blueprint` ou `Web Service`.
3. Conecte o provedor Git e aponte para o repositorio.
4. Se usar `Blueprint`, o Render le [render.yaml](C:/Users/lucasg/Desktop/portal-cct-mvp/render.yaml) automaticamente.
5. Se criar manualmente, use `Environment: Docker`.
6. Depois do deploy, abra a URL publica gerada pelo Render.

## O que ja funciona

- Dashboard com busca e alternancia entre grade e lista
- Cadastro, edicao e exclusao de empresas
- Cadastro, edicao e exclusao de instrumentos
- Detalhe da empresa com vinculo e desvinculo de instrumentos
- Historico basico de alteracoes
- Busca no Mediador por CNPJ, razao social e UF
- Importacao de instrumento do Mediador com vinculo automatico na empresa
- Link para visualizacao e download do documento oficial no Mediador
- Estado centralizado em SQLite quando o portal roda pelo servidor local
- API interna protegida contra acesso direto simples no navegador
- Arquivos internos e pasta `data/` fora da exposicao estatica

## Limites atuais

- No modo `file://`, o portal ainda usa `localStorage` como fallback de teste rapido
- Em hospedagem free, o Render pode colocar o servico para dormir quando ficar sem uso
- A integracao com o Mediador parseia HTML publico, entao pode exigir ajuste se o portal oficial mudar
