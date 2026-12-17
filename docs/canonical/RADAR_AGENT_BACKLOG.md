# Radar — backlog de execução do agente Instinct

**Objetivo:** transformar a implementação base em Radar semanal operacional, auditável e completo.  
**Repositório:** `futuremove-consulting/jardim-das-perdizes`.

## Instruções mandatórias

1. Ler `AGENTS.md`, `docs/canonical/README.md`, `RADAR_MASTER_SPEC.md`, `ARCHITECTURE.md`, `DATA_MODEL.md`, `MARKET_RADAR.md`, `OPERATIONS.md`, `STATUS_AND_ROADMAP.md`.
2. Trabalhar em branch por issue, TDD (RED antes de GREEN), pnpm only, PR para main.
3. Atualizar docs canônicos no mesmo PR.
4. Não criar projeto Supabase, banco, repo ou rotina semanal paralela.
5. Não alterar leads nem migrations aplicadas. Alterações de schema apenas aditivas e revisadas.
6. Não expor secrets. Não gravar fixture em produção.
7. Captei está adiada: proibido chamar, integrar, testar ou exigir credencial.
8. VISTA é opcional e apenas inventário próprio após credenciais; EEMOVEL não é fonte de preço sem evidência.
9. Não burlar CAPTCHA, paywall, robots, bloqueios ou termos de fontes.
10. Venda e locação permanecem analiticamente independentes.
11. Não marcar issue concluída sem testes e evidências anexadas.

## Épicos

### E1 — Persistência, contrato e integridade Supabase
Fechar inconsistências no endpoint e tornar persistência confiável, transacional/idempotente e auditável.

### E2 — Coleta pública e normalização
Implementar adaptadores autorizados e pipeline de parsing/normalização com cobertura mensurável.

### E3 — Resolução de identidade, deduplicação e revisão
Implementar matching conservador, identidade de origem e fila de revisão.

### E4 — Motor analítico e relatórios
Calcular indicadores independentes e snapshots reproduzíveis; gerar relatórios.

### E5 — Orquestração, deploy e operação E2E
Conectar automação semanal, configurar deploy, publicar artefatos e comprovar primeira rodada real.

### E6 — Configuração segura de produção e smoke tests operacionais
Concluir configuração de runtime, acesso protegido, validação da rota e operação segura em produção.
- Epic: [#19](https://github.com/futuremove-consulting/jardim-das-perdizes/issues/19)
- Task: [#20 Provisionar RADAR_INGEST_TOKEN e SUPABASE_SERVICE_ROLE_KEY](https://github.com/futuremove-consulting/jardim-das-perdizes/issues/20)
- Dependências: #16 e #17, coordenadas com o término de E1–E4.

### E7 — Conexão e atribuição do agente Instinct
- Task: [#23 Registrar e conectar Instinct ao Vercel Board e ao fluxo de execução](https://github.com/futuremove-consulting/jardim-das-perdizes/issues/23)
- Não considerar a label `executor=instinct` como atribuição efetiva. Atribuição só estará concluída quando o actor Instinct estiver listado, verificado e receber o claim.

## Sequência

E1 deve preceder o tráfego real. E2 e E3 podem avançar em paralelo após o contrato de dados. E4 depende de E2/E3. E5 integra e valida todos os componentes. E6 é requisito para o endpoint de produção. E7 habilita delegação rastreável ao agente Instinct.

## Auditoria de 16/12/2026 — estado atualizado

### Vercel e Supabase
- Projeto Vercel: `jardim-das-perdizes`, ID `prj_09d2p886HlZHE5Kd8OhfnNQrt64r`; deployment Production `dpl_9L6BjeaEM47tkPBGV12pJhPv4mq7` está READY.
- Projeto Supabase `ynvsuqudefjgnydcpgdy` está `ACTIVE_HEALTHY`.
- `SUPABASE_URL` e `RADAR_INGEST_TOKEN` constam em Production; token é `sensitive`, não descriptografar nem divulgar.
- `SUPABASE_SERVICE_ROLE_KEY` está ausente. A conexão Supabase atual fornece somente chaves públicas (anon/publishable), não a chave privilegiada. Não substituir service_role por chave pública.
- Não disparar novo deployment nem declarar E2E concluído antes da provisão segura da service role key.
- SSO protection está habilitada para deployments não servidos por custom domains; considerar isso nos smoke tests sem desabilitar proteção global.

### Auditoria do schema e segurança
- As sete tabelas Radar estão com RLS habilitado; as políticas existentes são restritas a `service_role`.
- Security Advisor: zero lints. Performance Advisor: quatro índices ainda não utilizados; não remover sem evidência.
- A tabela `listings` possui `listings_operation_price_check`; a tabela `listing_observations` ainda não possui constraint equivalente para segregar preço de venda e aluguel. Implementar migration aditiva e testes na [issue #9](https://github.com/futuremove-consulting/jardim-das-perdizes/issues/9).

### Primeira consulta pública exploratória
- Run Supabase `e6f30b9a-26e1-4db0-a4b8-75b19e64a65a`, status `partial`, 9 anúncios (4 venda / 5 locação), 9 observações, 4 itens em revisão, 0 snapshots.
- Fontes: páginas públicas do ITBI SP e ZAP Imóveis; não é adaptador automático nem representa cobertura integral.
- Evidências: `market-radar/preflight/2026-12-16.md`.

### Delegação ao Instinct — estado do board
- Board Vercel: `General`, canal `general`.
- Foi comprovada uma atribuição piloto da tarefa E1 ao Instinct. A tarefa permanece no estado `ready`; não há evidência de que o Instinct tenha assumido/feito claim da tarefa no Board.
- Foram criadas tarefas Vercel Board para os épicos E1–E7, todas com labels `project=jardim-das-perdizes`, `component=radar`, `executor=instinct`:
  - E1: `msg_de5320f9-ff59-4c06-8281-926c8fc376ce_1` — atribuição piloto ao Instinct comprovada; `ready`, ainda não assumida no Board
  - E2: `msg_861d0f44-3ca6-467d-9db7-d670dfea4d3f_1` — ready
  - E3: `msg_8e375bbe-cfaa-4c1b-b7d5-ef16b53c6085_1` — ready
  - E4: `msg_ead8e3eb-769c-4b95-b142-d1230dd05590_1` — ready
  - E5: `msg_e9df49d9-e81e-4b6a-ac13-099c0f6772cb_1` — blocked por dependências E1–E4
  - E6: `msg_d12024a1-84c6-4a2d-9f0b-041a4a93fc58_1` — blocked por service_role ausente e actor Instinct não registrado
  - E7: `msg_1f69129a-bd01-459d-8b6f-3b26b7a5174f_1` — blocked até registro do Instinct
  - As labels `executor=instinct` em E2–E7 são apenas metadados e não comprovam atribuição ao agente.
- As issues técnicas GitHub #2–#20 já existem; a #23 rastreia o registro/conexão do Instinct. A atribuição piloto de E1 não equivale a aceite, claim ou início de execução.

## Próximas ações obrigatórias
1. Acompanhar a tarefa piloto E1 e confirmar o claim/assunção pelo Instinct no Board; não tratar a atribuição como execução iniciada.
2. Provisionar `SUPABASE_SERVICE_ROLE_KEY` diretamente pelo canal seguro Supabase → Vercel Production; nunca enviar em chat/issue/commit.
3. Prosseguir com E1–E4 conforme backlog, sem reimplementar trabalho já concluído e com testes/evidências em PRs.
4. Depois, redeploy e smoke tests autenticados; conectar a automação semanal existente ao endpoint/publisher e executar E2E real controlado.
5. Só marcar run `succeeded` após reconciliação read-after-write e publicação completa.
