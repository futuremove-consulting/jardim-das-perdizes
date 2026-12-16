# Estado, lacunas e roadmap

> Auditoria documental baseada no repositório e nas configurações disponíveis em 16/12/2026. Atualizado após merge do PR #1 e auditoria autenticada do Supabase em 16/12/2026; não equivale a validação do pipeline com anúncios reais.

## 1. Estado comprovado

| Componente | Estado | Evidência/observação |
|---|---|---|
| Site Next.js | Presente no repositório | README e package.json |
| TypeScript / Next App Router | Declarado | Stack do projeto |
| Cadastro de condomínios | Presente | `src/data/condominiums.ts`, nove registros |
| Documentação VISTA | Presente | `docs/vista-integration.md` |
| Documentação Captei | Presente, integração adiada | `docs/captei-integration.md` |
| Estrutura Radar Venda | Presente | README, CSV vazio e ranking |
| Estrutura Radar Locação | Presente | README, CSV vazio e ranking |
| Automação única semanal | Ativa na configuração do ChatGPT | Rotina integrada; ainda sem execução validada |
| Supabase Radar | Schema/persistência base comprovados | Projeto ACTIVE_HEALTHY; 7 tabelas RLS, 2 migrations, 9 condomínios; coleta real pendente |
| Supabase Leads | Documentado, não comprovado | README lista variáveis; SDK não aparece no package.json consultado |
| Migrations do Radar | Aplicadas e versionadas | `20261216170000_market_radar_schema.sql`, `20261216192000_radar_security_indexes.sql` |
| Coleta real semanal | Não executada/validada | Não há snapshots de dados reais |
| Testes | Vitest/CI no PR #1; smoke SQL rollback-only aprovado | E2E com coleta real e deploy ainda pendentes |
| Deploy Vercel | Documentado | Estado atual não validado |

## 2. Bloqueio imediato — Supabase

A integração Supabase não pode ser testada nem garantida sem conexão autorizada ao projeto Supabase. A integração Supabase para ChatGPT foi localizada e sugerida para conexão, mas ainda não está confirmada como conectada.

Após a conexão, executar nesta ordem:
1. Identificar projeto, ambiente e schema ativo.
2. Inspecionar tabelas, policies, funções e migrations existentes sem modificar dados.
3. Comparar o estado real com `DATA_MODEL.md`.
4. Criar migration aditiva e revisada para o Radar; não sobrescrever tabelas de leads.
5. Aplicar em desenvolvimento/staging.
6. Executar smoke tests de insert, select, update/upsert, histórico, RLS e idempotência.
7. Inserir registros sintéticos com `is_test=true` ou namespace de teste inequívoco.
8. Executar fluxo completo venda + locação e validar read-after-write.
9. Gerar relatórios a partir dos dados lidos do banco.
10. Limpar registros de teste e comprovar a limpeza.
11. Só então declarar integração validada; registrar evidências e IDs de execução sem expor credenciais.

## 3. Discrepâncias a resolver

- README raiz menciona Supabase para leads, mas o `package.json` consultado não inclui `@supabase/supabase-js`. Auditar implementação real e atualizar dependências/documentação.
- O README principal documenta deploy Vercel e variáveis, mas não foi verificada configuração do projeto na Vercel.
- A arquitetura anterior do Radar mencionava Supabase como destino futuro; esta documentação passa a definir Supabase como persistência operacional-alvo, condicionado à conexão e migrations.
- CSVs atuais contêm apenas cabeçalhos. Não são prova de coleta nem de banco integrado.
- A automação do ChatGPT está configurada, mas sua existência não prova fluxo ponta a ponta.

## 4. Roadmap priorizado

### P0 — Conectar e validar Supabase
- Conectar a integração Supabase no ChatGPT.
- Identificar projeto e ambiente correto.
- Inspecionar schema, RLS, funções e credenciais.
- Aplicar migrations em ambiente seguro.
- Implementar cliente e repositório server-side no app, se ausentes.
- Validar gravação, leitura, atualização, histórico e RLS.
- Registrar evidências e status.

### P1 — Pipeline de dados do Radar
- Implementar adaptadores de fontes públicas permitidas.
- Implementar normalização e deduplicação.
- Implementar fila de revisão de condomínio/tipologia.
- Implementar snapshots independentes de venda e locação.
- Implementar read-after-write e idempotência.
- Conectar a automação semanal ao processo real, em vez de depender de escrita manual/CSV.

### P2 — Site e leads
- Auditar e concluir integração de leads.
- Testar formulários e persistência.
- Definir políticas de privacidade, retenção e RLS.
- Validar Vercel e variáveis por ambiente.

### P3 — VISTA
- Obter credenciais/tenant quando aprovado.
- Descobrir campos com `listarcampos`.
- Importar inventário próprio como carteira separada.
- Implementar sincronização incremental e reconciliação.

### P4 — Captei (futuro)
- Manter fora da implementação atual.
- Retomar somente mediante decisão explícita.
- Quando aprovada, integrar como fonte de anúncios de terceiros, nunca como inventário canônico.

## 5. Definição de pronto — Supabase + Radar

Só marcar **integrado e funcional fim a fim** quando todas as condições forem evidenciadas:
- conexão autenticada com o projeto correto;
- schema/migrations aplicados e versionados;
- RLS validada com perfis de acesso;
- teste de escrita e leitura posterior bem-sucedidos;
- atualização de anúncio preserva observações históricas;
- reexecução do mesmo lote não duplica dados;
- venda e locação permanecem segregadas;
- execução sintética percorre coleta → normalização → persistência → leitura → cálculo → relatórios;
- os dois relatórios são derivados dos dados persistidos;
- falha de banco produz status failed/partial, não falso sucesso;
- limpeza dos dados de teste comprovada;
- logs, evidências e commit SHA registrados.

Até cumprir tudo, o status deve permanecer **não validado**.


## 6. Atualização de integração — 16/12/2026

A conexão ao projeto Supabase `jardim-das-perdizes` (`ynvsuqudefjgnydcpgdy`) foi confirmada como `ACTIVE_HEALTHY`. O schema Radar foi aplicado e versionado em duas migrations:
- `market_radar_schema_20261216`
- `radar_security_indexes_20261216`

Estado verificado no banco:
- Sete tabelas Radar presentes em `public`, todas com RLS habilitado.
- Nove condomínios de referência carregados a partir de `src/data/condominiums.ts`.
- Políticas de acesso explícitas para `service_role`; sem privilégios de leitura para `anon` ou `authenticated`.
- Índices de busca e chaves estrangeiras presentes.
- Supabase Database Issues: sem findings warning/critical após a segunda migration.

Teste SQL rollback-only executado com sucesso: gravação e leitura de registros sintéticos de venda e locação, segregação de preços, idempotência de observações, proteção append-only, estado da execução e verificação de RLS. O fixture foi revertido ao final.

O repositório contém cliente server-side de persistência, endpoint autenticado `POST /api/radar/runs`, testes Vitest e workflow CI. O workflow está em execução na branch `feat/radar-supabase-integration`; build/testes ainda dependem do resultado do GitHub Actions.

**Ainda não concluído:** primeira execução com anúncios reais, configuração de `RADAR_INGEST_TOKEN` e variáveis Supabase no ambiente de produção, deploy do endpoint e publicação dos relatórios derivados de dados persistidos. Até essas etapas passarem, o fluxo fim a fim permanece **não validado**.


## 7. Atualização após merge e auditoria — 16/12/2026

PR #1 está merged em main (merge commit `f9a7d562b263aa887ea0f4176bd60ba1a43649c7`). Supabase projeto `jardim-das-perdizes` (`ynvsuqudefjgnydcpgdy`) ACTIVE_HEALTHY; duas migrations aplicadas; sete tabelas RLS; nove condomínios; smoke SQL rollback-only passou. Cliente REST server-side e endpoint autenticado estão no repositório.

O CI reportou sucesso para `pnpm test`, `pnpm lint`, `pnpm build` na branch de feature. Isso não prova deploy em produção.

### Lacunas confirmadas por inspeção de código
- Não há adaptadores/coletor de portais no Radar.
- Não há normalizador/parser nem deduplicador executável.
- Não há motor de cálculo de métricas/snapshots; API recebe snapshots prontos.
- Não há publisher que gere CSV, rankings e histórico a partir de dados relidos do Supabase.
- `persistRadarRun` marca succeeded antes de read-after-write; corrigir antes de produção.
- Payload sem validação runtime; sem transação de lote; reconciliação limitada.
- Secrets Vercel e deploy da rota não foram verificados.
- Automação semanal ainda não tem conexão operacional comprovada com endpoint e publisher.
- Primeira coleta real não executada.

Status do produto: **infraestrutura de persistência implementada; operação fim a fim pendente**. O plano detalhado está em [RADAR_MASTER_SPEC.md](./RADAR_MASTER_SPEC.md) e [RADAR_AGENT_BACKLOG.md](./RADAR_AGENT_BACKLOG.md).
