# Radar Imobiliário — especificação técnica mestre

**Versão:** 1.0  
**Revisão:** 16/12/2026  
**Repositório:** `futuremove-consulting/jardim-das-perdizes`  
**Supabase:** projeto `jardim-das-perdizes`, ID `ynvsuqudefjgnydcpgdy`  
**Estado do código:** PR #1 merged em `main`, merge commit `f9a7d562b263aa887ea0f4176bd60ba1a43649c7`.

Este documento descreve arquitetura aprovada, implementação confirmada e lacunas. “Existe no diagrama” não significa “está implementado”.

## 1. Objetivo e escopo

Monitorar oferta residencial em todos os condomínios do Jardim das Perdizes cadastrados em `src/data/condominiums.ts`, todas as metragens, tipologias e configurações, imóveis novos e usados, em dois mercados:
- Venda (`operation_type=sale`).
- Locação (`operation_type=rent`).

Uma única execução semanal coordenada coleta ambos. Coleta/normalização podem ser compartilhadas; universos, indicadores, snapshots, rankings, séries e relatórios são independentes. Uma síntese consolidada não pode misturar denominadores.

## 2. Princípios não negociáveis

1. Evidência e proveniência por anúncio: fonte, URL, ID externo quando existir, timestamp e atributos comprovados.
2. Preço pedido não é preço fechado; carteira própria não é mercado aberto.
3. Condomínio só é atribuído por evidência explícita e slug canônico; incerteza vai para revisão.
4. Não inferir venda/locação concluída por anúncio não localizado.
5. Histórico append-only; retry idempotente.
6. Campos ausentes são NULL, nunca zero ou estimativa silenciosa.
7. Nenhum dado sintético em produção.
8. Respeitar termos, robots, LGPD, CAPTCHA, paywalls e controles de acesso. Não contornar proteção.
9. Supabase é base operacional; GitHub é código/documentação/migrations/exportações versionadas.
10. Captei está adiada: não chamar, integrar, testar ou exigir credenciais nesta etapa.

## 3. Fontes e prioridade

| Fonte | Papel | Estado |
|---|---|---|
| Portais públicos e imobiliárias | Mercado aberto | Avaliar individualmente legalidade e disponibilidade; adaptadores pendentes |
| VISTA/Loft CRM | Carteira/inventário próprio | Não conectado; só usar após credenciais e teste |
| EEMOVEL | CRM | Não tratar como fonte de preço sem evidência |
| Captei | Mercado de terceiros | Adiada explicitamente |
| apto.vc | Referência editorial/estrutural | Não usar como preço autoritativo |

Uma fonte indisponível não bloqueia as demais. Reportar status por fonte e cobertura efetiva.

## 4. Arquitetura lógica e estado

```text
Automação semanal
  -> coleta autorizada de fontes (PENDENTE)
  -> parser/normalizador (PENDENTE)
  -> identificação condomínio + dedupe + revisão (PENDENTE)
  -> métricas independentes venda/locação (PENDENTE)
  -> payload RadarRunInput
  -> POST /api/radar/runs (IMPLEMENTADO)
  -> route.ts: Bearer auth (IMPLEMENTADO)
  -> persistence.ts: REST/PostgREST server-side (IMPLEMENTADO)
  -> Supabase: 7 tabelas (MIGRADO/AUDITADO)
  -> read-after-write (IMPLEMENTADO, reconciliação parcial)
  -> publisher GitHub (PENDENTE)
  -> fechar run após todas as etapas (PENDENTE/A CORRIGIR)
```

### Fonte de verdade por camada

- Cadastro de condomínios: `src/data/condominiums.ts`, reconciliado com `public.condominiums`.
- Estado operacional/histórico: Supabase.
- Código, migrations, documentação, relatórios exportados e snapshots: GitHub.
- Orquestração: automação semanal única, mas integração efetiva com endpoint/publisher ainda não comprovada.
- Deploy do site: Vercel; configuração de secrets precisa ser verificada.

## 5. Código e responsabilidades reais

| Caminho | Função |
|---|---|
| `src/lib/radar/types.ts` | RadarOperation, RadarListingInput, RadarSnapshotInput, RadarRunInput/Result |
| `src/lib/radar/persistence.ts` | PostgREST via fetch, condomínio por slug, upsert listings/sources, insert observations, snapshots, status e leitura |
| `src/app/api/radar/runs/route.ts` | POST Node, Bearer token, parse JSON, persistência e verificação |
| `src/lib/radar/persistence.test.ts` | Testes com fetch mockado |
| `src/app/api/radar/runs/route.test.ts` | Testes da rota com persistência mockada |
| `supabase/migrations/20261216170000_market_radar_schema.sql` | Sete tabelas, constraints, trigger, RLS, seed |
| `supabase/migrations/20261216192000_radar_security_indexes.sql` | Policies service_role e índices |
| `supabase/tests/radar_schema_smoke.sql` | Fixture SQL rollback-only |
| `.github/workflows/ci.yml` | pnpm test, lint, build |

A persistência usa `fetch` e PostgREST; não usa `@supabase/supabase-js`.

## 6. Contrato da API existente

- Método/caminho: `POST /api/radar/runs`.
- Header: `Authorization: Bearer <RADAR_INGEST_TOKEN>`.
- Env server-side: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RADAR_INGEST_TOKEN`.
- Payload: `RadarRunInput` definido em `src/lib/radar/types.ts`.
- A rota responde 401 sem token, 400 para JSON inválido, 201 quando persistência e verificação reportam sucesso, 502 em falha.

**Limitações a corrigir antes de produção:**
- JSON é type-cast, sem validação runtime robusta.
- Não há limite explícito de payload/rate limit.
- Escritas são requests sequenciais independentes, sem transação de lote.
- Persistência marca `radar_runs` succeeded antes da leitura posterior.
- Read-after-write compara status e contagem de observações/snapshots, não todos os listings, sources, valores e relacionamentos.
- Falha no read-after-write pode retornar 502 com run já succeeded.
- Não há integração real provada da automação com a rota.

## 7. Modelo físico Supabase

Projeto já auditado como ACTIVE_HEALTHY em 16/12/2026. Migrations aplicadas:
- `20261216170000_market_radar_schema.sql`
- `20261216192000_radar_security_indexes.sql`

Tabelas:
1. `condominiums`: nove slugs canônicos.
2. `radar_runs`: execução, metodologia, status, contadores, erros.
3. `listings`: anúncio canônico, operação, condomínio, atributos, preço/status atual.
4. `listing_sources`: fonte, ID externo/URL e proveniência.
5. `listing_observations`: histórico por anúncio/run, append-only.
6. `market_snapshots`: agregados por operação/condomínio/segmento.
7. `review_queue`: ambiguidades e revisão humana.

RLS habilitado nas sete; acesso operacional concedido a `service_role`; sem leitura para `anon` e `authenticated`. O smoke test SQL rollback-only validou venda/locação, segregação de preço, idempotência, trigger append-only, RLS e read-after-write, com rollback.

Não inventar tabelas `sources`, `listing_history` ou `radar_reports`. O DDL é a fonte do schema real. Alterações futuras são migrations aditivas.

## 8. Contrato de dados normalizados

Cada anúncio deve carregar:
- UUID canônico;
- sale/rent;
- fonte, URL, ID externo (ou chave de origem `url:<url>`);
- observedAt;
- condomínio apenas quando confirmado por evidência;
- condição new/used/unknown;
- área útil/total em m², dormitórios, suítes, banheiros, vagas;
- preço de venda OU aluguel mensal;
- condomínio e IPTU separados;
- status observado active/inactive/not_seen/unknown;
- raw attributes minimizados;
- grau/nota de evidência.

Venda preenche `asking_price_brl`; locação preenche `asking_rent_brl`. Nunca ambos. Não confundir preço anunciado com preço negociado. IPTU precisa ter periodicidade identificada antes de somar custo mensal.

## 9. Identidade, deduplicação e condomínio

- ID externo por fonte é a chave de origem preferida.
- Sem ID externo, usar URL como `source_listing_id=url:<url>`, sempre escopado por fonte.
- Deduplicação entre fontes usa sinais múltiplos; similaridade gera candidato, não merge automático quando ambíguo.
- Preservar vínculos de todas as fontes.
- Condomínio só é associado com evidência explícita; slug deve existir em condominiums.
- Ambiguidade vai a review_queue e fica fora das estatísticas por condomínio.
- A ausência em uma rodada significa “não localizado”; não marca vendido/alugado.

## 10. Indicadores e relatórios

### Venda
Anúncios únicos ativos; preço pedido mediano/médio/P25/P75; R$/m² por área útil; distribuição por condomínio, tipologia, área, dormitórios, suítes, vagas e condição; entradas, alterações, não localizados e tempo observado.

### Locação
Anúncios únicos ativos; aluguel mensal pedido e aluguel/m²; condomínio e IPTU separados; custo mensal total apenas com componentes e periodicidades conhecidos; distribuição equivalente; entradas, alterações e não localizados.

### Yield bruto
`(aluguel mensal comparável × 12 / preço de venda comparável) × 100`. Só quando tipologia, área, condomínio/período forem comparáveis; apresentar n de ambos e método. Nunca chamar de yield líquido.

Toda métrica: data de corte, n, cobertura por condomínio/fonte, critérios, ressalvas. Null não é zero. Não misturar áreas úteis e totais. Outliers são investigados, não removidos silenciosamente.

## 11. Artefatos GitHub esperados

- `market-radar/vendas/listings.csv`
- `market-radar/vendas/ranking-atual.md`
- `market-radar/vendas/historico/YYYY-MM-DD.md`
- `market-radar/locacao/listings.csv`
- `market-radar/locacao/ranking-atual.md`
- `market-radar/locacao/historico/YYYY-MM-DD.md`
- `market-radar/historico/YYYY-MM-DD.md`

Antes de atualizar, ler SHA atual. Criar snapshots sem sobrescrever datas anteriores. Todo relatório é derivado de dados consultados de volta no Supabase; CSV não é fonte transacional. Guardar commit SHA e run_id.

## 12. Estados da execução

- running: execução aberta.
- partial: persistência/coleta/publicação parcial com erro registrado.
- failed: falha impeditiva.
- succeeded: somente após coleta exigida, persistência, read-after-write reconciliado, cálculo e publicação de todos os relatórios exigidos.

O código atual ainda marca succeeded cedo demais; issue dedicada deve corrigir.

## 13. Segurança e LGPD

Segredos server-side apenas. Nunca usar NEXT_PUBLIC para service key/token. Não registrar PII desnecessária. Não publicar identificadores de anunciantes. RLS e least privilege. Sem bypass de CAPTCHA, paywall, login, robots ou termos. Não incluir valores de secrets em issues, PRs, Actions logs ou documentação.

## 14. Testes e Definition of Done

- Unitários para parser, normalização, matching, métricas e publisher.
- Integração Supabase para constraints, RLS, idempotência, append-only, read-after-write.
- E2E em ambiente isolado, sem fixtures sintéticas em produção.
- CI verde: pnpm test, lint, build.
- Deploy comprovado e secrets presentes (sem revelar).
- Primeira coleta real pequena, revisada e autorizada.
- Relatórios GitHub publicados a partir do banco e reconciliados.
- Run succeeded somente depois de todas as verificações.
- Documentação canônica e changelog atualizados no PR.

## 15. Estado atual

Implementado e comprovado: schema Supabase, RLS, migrations, nove condomínios, smoke SQL, camada básica de persistência, endpoint e testes unitários de rota/persistência; PR #1 merged.

Pendente: adaptadores públicos, parsing/normalização, deduplicação, cálculo de métricas, integração operacional da automação, endurecimento da API e persistência, secrets/deploy, publisher GitHub, E2E real e primeira rodada real.

Ver [RADAR_AGENT_BACKLOG.md](./RADAR_AGENT_BACKLOG.md) e as issues abertas vinculadas aos épicos.


## 16. Primeira consulta pública exploratória — 16/12/2026

Foi executada uma consulta manual de preflight a páginas públicas e seus dados foram persistidos no Supabase para testar proveniência, separação de operação, vínculo conservador de condomínio e read-after-write.

- Run: `e6f30b9a-26e1-4db0-a4b8-75b19e64a65a`.
- Status: `partial`, metodologia `public-web-preflight-v1`.
- Amostra: 4 anúncios de venda (ITBI SP), 5 anúncios de locação (ZAP Imóveis).
- Persistência conferida: 9 listings, 9 listing_sources, 9 listing_observations; 4 itens de revisão; nenhum snapshot.
- Medianas observadas: venda R$ 2.050.000 (n=4); aluguel R$ 9.000/mês (n=5). Não representam o mercado total.
- Condomínio só foi associado nos anúncios com identificação explícita. Não atribuir condomínio por endereço, rua, metragem ou semelhança.
- Área reportada pela fonte foi preservada em `raw_attributes.reported_area_m2`; `usable_area_m2` e `total_area_m2` ficaram NULL, pois o tipo de área não estava comprovado.
- Não foi calculado R$/m² nem criado snapshot oficial.
- Relatório e URLs de origem: [market-radar/preflight/2026-12-16.md](../../market-radar/preflight/2026-12-16.md).

### Produção
O deployment Vercel `dpl_9L6BjeaEM47tkPBGV12pJhPv4mq7` está READY. `SUPABASE_URL` e `RADAR_INGEST_TOKEN` estão em Production; o token foi armazenado como sensitive. `SUPABASE_SERVICE_ROLE_KEY` continua ausente. O endpoint não foi validado via HTTP autenticado; a primeira consulta foi persistida pelo conector Supabase e permanece partial.

A operação completa depende de E1–E5/E6: endurecimento da API/persistência, adaptadores autorizados, parser, deduplicação, métricas, publisher e smoke/E2E.
