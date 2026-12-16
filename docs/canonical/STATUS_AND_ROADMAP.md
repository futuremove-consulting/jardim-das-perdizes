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

## 2. Estado atual e próximos passos

A conexão e o schema do Supabase já foram validados. Não há bloqueio de conexão para a camada de persistência. O bloqueio atual é completar o produto operacional e validar produção.

1. Endurecer API e ciclo de vida do run (issues #7–#9).
2. Definir fontes públicas permitidas e implementar adaptadores/normalização (issues #10–#11).
3. Implementar identidade, deduplicação e revisão (issues #12–#13).
4. Implementar motor analítico, snapshots e publisher (issues #14–#15).
5. Verificar deploy/secrets, conectar automação e executar E2E/primeira coleta real (issues #16–#17).

## 3. Discrepâncias e riscos conhecidos

- A persistência usa REST/PostgREST via fetch; ausência de `@supabase/supabase-js` é intencional no código atual.
- O endpoint recebe registros normalizados; não coleta anúncios nem calcula indicadores.
- O código marca `radar_runs` succeeded antes do read-after-write. Corrigir antes de produção.
- Read-after-write não reconcilia todos os registros/valores/relacionamentos.
- Payload não tem validação runtime completa; persistência não é transação de lote.
- Deploy Vercel e secrets de produção ainda não foram verificados.
- Automação semanal não tem integração operacional comprovada com endpoint e publisher.
- Não há adaptadores de coleta, deduplicador, motor de métricas ou publisher GitHub implementados.

## 4. Roadmap priorizado

### P0 — Integridade de persistência
Issues #7, #8 e #9. Bloqueia tráfego real.

### P1 — Coleta e identidade
Issues #10, #11, #12 e #13. Fontes permitidas, parsing, proveniência, matching e review.

### P2 — Análise e publicação
Issues #14 e #15. Métricas independentes e exportações derivadas do banco.

### P3 — Produção e validação
Issues #16 e #17. Deploy, secrets, automação e primeira rodada real.

### Fora do escopo
Captei continua adiada. VISTA é futuro e opcional, condicionado a credenciais/conexão. EEMOVEL não é fonte de preço sem evidência.

## 5. Definição de pronto — Radar ponta a ponta

- coleta de fontes autorizadas, com cobertura/erros;
- normalização e deduplicação testadas;
- condomínio comprovado ou item em review_queue;
- persistência Supabase com histórico append-only e idempotência;
- read-after-write reconciliando anúncios, fontes, observações, snapshots e valores;
- métricas de venda e locação independentes;
- relatórios publicados a partir dos dados relidos do banco;
- execução succeeded apenas após publicação;
- CI, testes integrados e E2E verdes;
- deploy e secrets verificados sem expor valores;
- primeira rodada real controlada com run_id, commit SHA e limitações registradas;
- documentação canônica atualizada.

Até cumprir tudo, status do produto permanece **infraestrutura de persistência implementada; fluxo fim a fim não validado**.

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


## 8. Auditoria autenticada Vercel e prontidão de produção — 16/12/2026

### Infraestrutura confirmada
- Projeto Vercel correto localizado na equipe FutureMove: `jardim-das-perdizes`, ID `prj_09d2p886HlZHE5Kd8OhfnNQrt64r`, framework Next.js.
- Deployment anterior em produção: `dpl_8z5hYEa7fhPytqCnXzadNG4WSjQz`, estado READY, commit `71c62d155a4a99befeab0d4688bc8353bd584bb5`.
- PR #18 foi mergeado por squash; merge commit `da4bf8d009374a9ac9c2e87421c9c84826d2f1a2`. CI do PR concluiu com sucesso: pnpm install, test, lint e build.
- Novo deployment de produção disparado para o merge commit: `dpl_9L6BjeaEM47tkPBGV12pJhPv4mq7`. Na última leitura permanecia BUILDING; não declarar READY até confirmação.
- Supabase `ynvsuqudefjgnydcpgdy` permanece ACTIVE_HEALTHY; URL do projeto confirmada.
- `SUPABASE_URL` configurada no Vercel em Production.

### Bloqueios comprovados
- `RADAR_INGEST_TOKEN` e `SUPABASE_SERVICE_ROLE_KEY` não constam na listagem de variáveis de Production. Valores não foram lidos nem expostos.
- A service_role key deve ser obtida pelo administrador no Supabase Dashboard/secret manager e inserida como sensitive no Vercel; o conector Supabase disponível não fornece essa chave secreta.
- Smoke test da rota no deployment recém-criado não foi concluído: deployment ainda BUILDING e o projeto tem SSO protection para todos os deployments exceto custom domains.
- O projeto Vercel não reporta vínculo Git no objeto do projeto, embora os deployments recentes contenham metadados GitHub do repositório.
- Não há adaptadores de coleta, normalizador/deduplicador, motor analítico ou publisher implementados; portanto não executar coleta de produção nem inventar dados.
- A automação semanal não tem integração operacional comprovada com endpoint e publisher.

### Backlog adicionado
- Epic #19 — E6: configuração segura de produção e smoke tests operacionais.
- Task #20 — provisionar `RADAR_INGEST_TOKEN` e `SUPABASE_SERVICE_ROLE_KEY` com validação segura.
- Permanecem abertas #7–#17; seguir dependências E1 → E2/E3 → E4 → E5.

**Status:** deploy anterior disponível; novo deployment pós-PR em processamento; URL do Supabase configurada; dois secrets essenciais ausentes; Radar não está pronto para ingestão real.

## 9. Nova auditoria e primeira consulta registrada — 16/12/2026

### Produção e secrets
- Vercel project `jardim-das-perdizes` (`prj_09d2p886HlZHE5Kd8OhfnNQrt64r`) segue com deployment Production `dpl_9L6BjeaEM47tkPBGV12pJhPv4mq7` em estado READY, commit `da4bf8d009374a9ac9c2e87421c9c84826d2f1a2`.
- `SUPABASE_URL` está configurada em Production.
- `RADAR_INGEST_TOKEN` foi gerado com aleatoriedade criptográfica e armazenado como variável `sensitive` em Production. O valor não foi exibido nem registrado.
- `SUPABASE_SERVICE_ROLE_KEY` continua ausente. A chave não é disponibilizada pelo conector Supabase usado nesta sessão.
- Alterações de env exigem novo deployment para entrar no runtime; aguardar provisionamento de service_role antes de redeploy e smoke test.
- O endpoint não foi validado via HTTP autenticado. Não desabilitar SSO globalmente.

### Primeira consulta pública (não é ainda a rotina automática completa)
- Automação semanal integrada existente localizada e executada manualmente nesta conversa; não foi criada uma rotina paralela. A rotina integrada está ativa às segundas-feiras de manhã (America/Sao_Paulo); a automação antiga de locação isolada permanece pausada.
- Run Supabase: `e6f30b9a-26e1-4db0-a4b8-75b19e64a65a`, status `partial`, metodologia `public-web-preflight-v1`.
- Coleta exploratória em páginas públicas: 4 anúncios de venda do ITBI SP e 5 de locação do ZAP Imóveis.
- 9 anúncios, 9 fontes, 9 observações persistidos e consultados novamente; 5 vínculos de condomínio por evidência explícita; 4 itens na `review_queue`.
- Mediana de preço pedido da amostra de venda: R$ 2.050.000 (n=4). Mediana do aluguel pedido: R$ 9.000/mês (n=5). São estatísticas exclusivamente da amostra, não estimativas do mercado completo.
- Não foram criados `market_snapshots`: semântica da área (útil/total) não foi comprovada, a amostra é pequena e o motor analítico ainda não foi implementado. Não publicar R$/m².
- Detalhes e links de evidência em [preflight de 16/12/2026](../../market-radar/preflight/2026-12-16.md).

### Estado de produto
O Supabase já contém dados públicos reais da primeira consulta exploratória. Isso **não** equivale à rotina de coleta automatizada, cobertura completa, E2E do endpoint, cálculos oficiais ou publicação dos rankings. O run foi corretamente mantido como `partial`.

### Bloqueios restantes
1. Provisionar `SUPABASE_SERVICE_ROLE_KEY` como sensitive em Vercel Production, server-side.
2. Redeployar após configuração final e testar endpoint com autenticação, payload inválido e persistência em ambiente adequado.
3. Concluir issues #7–#15: validação runtime, ciclo do run, constraints, fontes/adaptadores, normalização, dedupe/review, métricas e publisher.
4. Conectar/validar a rotina semanal única ao pipeline automatizado e publicar relatórios derivados do Supabase.
5. Executar E2E controlado e primeira rodada automática completa; só então permitir `succeeded`.

**Status vigente:** site em produção READY; consulta exploratória real persistida parcialmente; Radar automático fim a fim ainda não operacional.
