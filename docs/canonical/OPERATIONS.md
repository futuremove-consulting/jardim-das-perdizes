# Operação, segurança e qualidade

## 1. Ambientes

Ambientes recomendados:
- desenvolvimento: projeto Supabase separado ou branch isolada;
- staging: validação integrada antes de produção;
- produção: dados reais, acesso mínimo e backups habilitados.

Não usar produção para testes destrutivos ou carga sintética sem identificação. Dados de teste devem ter prefixo/flag inequívoca e ser removidos por rotina controlada.

## 2. Configuração

O README raiz documenta:
- `APP_MODE`;
- `NEXT_PUBLIC_SITE_URL`;
- `NEXT_PUBLIC_WHATSAPP_NUMBER`;
- `NEXT_PUBLIC_GA4_MEASUREMENT_ID`;
- `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY`.

A documentação não prova que todas essas variáveis estejam consumidas pelo código atual. Antes do deploy, auditar referências no código e validar configuração por ambiente.

Regras:
- variáveis server-only não podem usar prefixo `NEXT_PUBLIC_`;
- não commitar `.env.local`, tokens ou dumps com PII;
- nunca imprimir segredos em logs ou mensagens de erro;
- falha de configuração deve produzir erro explícito e observável.

## 3. Segurança e LGPD

- Minimização de dados: coletar apenas o necessário para a finalidade.
- Leads e dados de contato têm acesso restrito, retenção e descarte definidos.
- Não publicar nome, telefone, e-mail ou identificadores pessoais de anunciantes.
- Não incluir PII em URL, analytics ou logs.
- RLS habilitado em tabelas expostas.
- Service role somente em processos server-side protegidos.
- Segredos rotacionáveis e armazenados em secret manager do ambiente.
- Backups e procedimento de restauração documentados e testados.

## 4. Execução semanal

A orquestração única executa:
1. iniciar `radar_runs`;
2. coletar fontes autorizadas (sem Captei nesta fase);
3. normalizar e deduplicar;
4. persistir anúncios e observações;
5. ler de volta e conferir;
6. gerar métricas separadas de venda/locação;
7. publicar relatórios e snapshots no GitHub;
8. fechar execução como succeeded, partial ou failed.

O horário é flexível no período da manhã de segunda-feira, fuso `America/Sao_Paulo`. A automação deve evitar disparos concorrentes e usar idempotência por `run_id`.

## 5. Monitoramento

Registrar por execução:
- run_id, início/fim, versão da metodologia;
- fonte e status de acesso;
- anúncios encontrados, normalizados, deduplicados e persistidos;
- contagem de venda e locação;
- anúncios sem condomínio confirmado;
- falhas por fonte e por etapa;
- duração;
- confirmação de read-after-write;
- commit SHA do relatório.

Alertar quando:
- nenhuma fonte acessível;
- cobertura de condomínios cair abruptamente;
- contagem zerar ou variar de modo atípico;
- campos críticos ausentes;
- banco indisponível;
- leitura posterior não encontrar os dados gravados;
- commit falhar.

## 6. QA obrigatório

Testes unitários:
- parsing de preço/área;
- normalização de operação;
- identificação e classificação de condomínio;
- deduplicação determinística;
- detecção de alteração de preço;
- cálculos de R$/m², custo mensal e yield;
- filtros de amostra mínima.

Testes de integração:
- conexão Supabase;
- insert/upsert;
- constraints e foreign keys;
- RLS/permissões;
- leitura posterior;
- idempotência;
- rollback/recuperação;
- geração de snapshot a partir dos registros persistidos.

Testes ponta a ponta:
- lote sintético explicitamente marcado como teste;
- execução de venda e locação;
- persistência e leitura;
- geração dos dois relatórios;
- conferência de totais e separação de operações;
- limpeza segura dos dados sintéticos.

## 7. Backup e recuperação

Definir retenção e frequência de backup do projeto Supabase. Testar restauração em ambiente não produtivo. GitHub não substitui backup do banco.

## 8. Critério de encerramento de incidente

Uma falha só é encerrada após:
- causa identificada;
- correção registrada;
- teste de regressão;
- reexecução idempotente;
- confirmação de dados e relatório.


## Estado do Radar em 16/12/2026

As migrations e o smoke SQL rollback-only estão aplicados/testados. O endpoint e a persistência base existem. Deploy/secrets de produção, coleta real, motor analítico, publisher e E2E real permanecem pendentes. O código marca run succeeded antes do read-after-write; isso é um bloqueio de produção com issue dedicada. Ver [RADAR_MASTER_SPEC.md](./RADAR_MASTER_SPEC.md) e [RADAR_AGENT_BACKLOG.md](./RADAR_AGENT_BACKLOG.md).


## 8. Evidência de produção — 16/12/2026

- Vercel project: `jardim-das-perdizes` (equipe FutureMove).
- Deployment production anterior: READY. PR #18 corrigiu build dependente de Google Fonts; merge commit `da4bf8d009374a9ac9c2e87421c9c84826d2f1a2`, CI test/lint/build verde.
- Novo deployment `dpl_9L6BjeaEM47tkPBGV12pJhPv4mq7` foi criado para produção; estado observado BUILDING. Reconsultar antes de afirmar conclusão.
- `SUPABASE_URL` presente no ambiente Production.
- `RADAR_INGEST_TOKEN` e `SUPABASE_SERVICE_ROLE_KEY` não listados em Production. Provisionar ambos como sensitive/encrypted; nunca enviar pelo chat, commitar ou registrar em logs.
- Service role deve permanecer exclusivamente server-side. Não usar prefixo `NEXT_PUBLIC_`.
- SSO protection está habilitado em todos os deployments exceto custom domains. Planejar smoke tests com autenticação apropriada, sem desabilitar proteção global.
- Nenhum dado sintético foi inserido em produção. Não disparar coleta até validar autenticação, integridade E1, adaptadores E2, dedupe E3, métricas/publicação E4.
- Backlog: epic #19 e task #20. Seguir também #7–#17.


## 9. Evidência operacional atualizada — 16/12/2026

### Vercel / produção
- Projeto `jardim-das-perdizes`; deployment Production READY: `dpl_9L6BjeaEM47tkPBGV12pJhPv4mq7`.
- `SUPABASE_URL`: configurada em Production.
- `RADAR_INGEST_TOKEN`: gerado criptograficamente e armazenado como `sensitive` em Production; nunca copiar para logs, issues ou documentação.
- `SUPABASE_SERVICE_ROLE_KEY`: ausente. Obter no painel Supabase/secret manager autorizado e inserir diretamente no Vercel como `sensitive`; não compartilhar no chat.
- Após provisionar service_role, disparar novo deployment (env vars só são aplicadas a novos deployments), verificar estado READY e executar smoke tests com SSO/autenticação apropriados.
- Não desabilitar SSO globalmente nem expor a service_role no cliente.

### Primeira consulta pública — run parcial
- `run_id=e6f30b9a-26e1-4db0-a4b8-75b19e64a65a`, metodologia `public-web-preflight-v1`, status `partial`.
- 4 anúncios de venda (ITBI SP) + 5 de locação (ZAP Imóveis).
- Persistidos e relidos: 9 listings, 9 listing_sources, 9 listing_observations, 4 review_queue.
- Condomínio associado somente nos 5 casos com evidência explícita; quatro casos sem identificação segura ficaram pendentes de revisão.
- Medianas de amostra: venda R$ 2,05 mi (n=4); aluguel R$ 9 mil/mês (n=5). Não extrapolar.
- Nenhum snapshot foi gerado. Área útil/total não foi inferida; semântica de IPTU/área precisa de parser estruturado e validação.
- Relatório com anúncios e links: `market-radar/preflight/2026-12-16.md`.

### Regra de status
Este run deve permanecer `partial`: foi uma consulta manual exploratória com cobertura limitada, sem adaptadores automatizados, métricas oficiais, publisher ou E2E da API. Não alterar para `succeeded` retroativamente.
