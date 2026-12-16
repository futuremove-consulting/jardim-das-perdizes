# Decisões arquiteturais — ADR log

## ADR-001 — Um radar, dois módulos analíticos
**Status:** aprovado.

Uma única orquestração semanal e pipeline compartilhado para coleta/normalização/deduplicação. Venda e locação mantêm indicadores, séries históricas, rankings e relatórios independentes. Uma síntese integrada pode comparar os dois mercados sem misturar amostras.

## ADR-002 — Supabase como persistência operacional
**Status:** arquitetura aprovada; implementação não validada.

Supabase/Postgres será a base operacional para anúncios, observações históricas, execuções e snapshots. GitHub armazena código, migrations, documentação e snapshots exportados. CSV não é banco transacional.

## ADR-003 — Captei adiada
**Status:** aprovado; fora da etapa atual.

Não implementar, testar ou exigir credenciais Captei agora. A documentação técnica existente permanece como referência para futura retomada, sem participação no pipeline atual.

## ADR-004 — VISTA como inventário próprio futuro
**Status:** planejado, não conectado.

VISTA/Loft CRM será fonte do inventário próprio/carteira, distinta do mercado aberto. A integração só pode ser considerada ativa após credenciais, descoberta de campos e testes.

## ADR-005 — Evidência e proveniência obrigatórias
**Status:** aprovado.

Todo anúncio precisa de fonte, URL, data de observação e atributos verificáveis. Preço pedido, preço de carteira e preço fechado são categorias distintas. Dados incertos não entram em estatísticas confirmadas.

## ADR-006 — Histórico append-only
**Status:** aprovado.

Cada rodada cria observações históricas imutáveis e identificadas por execução. Atualizar o estado corrente não apaga o preço/status anterior. Ausência em uma coleta não prova venda ou locação.

## ADR-007 — Segurança e LGPD
**Status:** aprovado.

Segredos apenas server-side; PII minimizada e restrita; RLS em tabelas expostas; não publicar dados pessoais de anunciantes ou leads.


## ADR-008 — REST/PostgREST server-side
**Status:** implementado.

O Radar usa `fetch` server-side contra PostgREST, sem SDK `@supabase/supabase-js`. Reavaliar apenas com justificativa técnica e testes.

## ADR-009 — GitHub não substitui persistência
**Status:** aprovado.

Supabase é a base operacional. GitHub guarda código, migrations, documentação e relatórios exportados; relatórios devem derivar de registros lidos do banco.

## ADR-010 — Sucesso somente após reconciliação e publicação
**Status:** aprovado; implementação pendente.

A execução só termina succeeded após persistência, read-after-write reconciliado e publicação. O código atual fecha succeeded cedo demais; corrigir antes de tráfego real.
