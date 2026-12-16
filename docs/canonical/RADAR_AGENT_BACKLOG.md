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

## Sequência

E1 deve preceder o tráfego real. E2 e E3 podem avançar em paralelo após o contrato de dados. E4 depende de E2/E3. E5 integra e valida todos os componentes. Os épicos e tarefas executáveis estão registrados como issues GitHub com prefixos [EPIC] e [TASK].


### E6 — Configuração segura de produção e smoke tests operacionais
Concluir configuração de runtime, acesso protegido, validação da rota e operação segura em produção.
- Epic: [#19](https://github.com/futuremove-consulting/jardim-das-perdizes/issues/19)
- Task: [#20 Provisionar RADAR_INGEST_TOKEN e SUPABASE_SERVICE_ROLE_KEY](https://github.com/futuremove-consulting/jardim-das-perdizes/issues/20)
- Dependências: #16 e #17, coordenadas com o término de E1–E4.

### Auditoria 16/12/2026
- Vercel project `jardim-das-perdizes` identificado; deployment production anterior READY.
- PR #18 mergeado; CI verde; novo deploy pós-merge disparado, ainda BUILDING na última leitura.
- `SUPABASE_URL` configurada em Production.
- `RADAR_INGEST_TOKEN` e `SUPABASE_SERVICE_ROLE_KEY` ausentes; inserir por secret manager seguro, sem revelar valores.
- Não executar ingestão real antes de E1–E4 e smoke tests autorizados.


### Auditoria e primeira consulta — 16/12/2026 (estado que substitui os registros anteriores)
- Vercel Production deployment `dpl_9L6BjeaEM47tkPBGV12pJhPv4mq7` está READY.
- `SUPABASE_URL` e `RADAR_INGEST_TOKEN` estão configuradas em Production; o token é `sensitive` e seu valor não deve ser recuperado ou divulgado.
- `SUPABASE_SERVICE_ROLE_KEY` permanece ausente; issue #20 continua aberta. Após inserção segura, redeploy e validar endpoint.
- Primeira consulta pública exploratória registrada no Supabase: run `e6f30b9a-26e1-4db0-a4b8-75b19e64a65a`, status `partial`, 9 anúncios (4 venda / 5 locação), 9 observações, 4 itens em revisão, 0 snapshots.
- A consulta utilizou páginas públicas do ITBI SP e ZAP Imóveis; não é adaptador automático nem representa cobertura integral.
- Evidências: `market-radar/preflight/2026-12-16.md`.
- Issues #7–#15 permanecem abertas para implementação técnica; #16–#17 e #20 bloqueiam a operação automática completa.
- A automação integrada semanal já existe e está ativa; a automação antiga de locação isolada está pausada. Não criar duplicatas.
