# Radar — integração Supabase

## Estado e contrato

O Radar usa o projeto Supabase existente `jardim-das-perdizes` e o repositório `futuremove-consulting/jardim-das-perdizes`. Não criar projeto, banco ou repositório paralelo.

A migration `supabase/migrations/20261216170000_market_radar_schema.sql` cria o schema operacional descrito em `DATA_MODEL.md`: `condominiums`, `listings`, `listing_sources`, `listing_observations`, `radar_runs`, `market_snapshots` e `review_queue`. Ela não altera a tabela de leads.

## Endpoint de ingestão

`POST /api/radar/runs`

- Header obrigatório: `Authorization: Bearer <RADAR_INGEST_TOKEN>`.
- O endpoint é server-side e exige `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` e `RADAR_INGEST_TOKEN`.
- O token e a service-role key nunca são enviados ao navegador nem commitados.
- Payload e exemplos TypeScript estão em `src/lib/radar/types.ts`.
- O endpoint persiste a execução, anúncios, vínculos de fonte, observações imutáveis e snapshots.
- Uma falha deixa a execução como `partial`; não retorna sucesso.
- Após gravar, faz leitura posterior de execução, observações e snapshots. Só retorna HTTP 201 quando o read-after-write confere.

## Idempotência e separação

- A execução é identificada por UUID.
- Anúncios são upsert por UUID canônico.
- Vínculos de origem usam a identidade `source_name + source_listing_id`.
- Observações usam unicidade `listing_id + run_id`, sem sobrescrever rodadas anteriores.
- Venda e locação compartilham o formato de anúncio, mas preços e snapshots são segregados por `operation_type`.
- Slugs de condomínio precisam existir no cadastro canônico; não são criados implicitamente pelo coletor.

## Segurança

Todas as tabelas têm RLS habilitado. Não há políticas de leitura/escrita para `anon` ou `authenticated`; privilégios de tabela são concedidos somente a `service_role`. O endpoint valida um token próprio antes de usar a chave de serviço no servidor.

## Limitações da entrega

A integração disponibiliza persistência e verificação para uma execução já coletada/normalizada. Ela não implementa scraping, não contorna proteções de portais e não habilita Captei, VISTA ou EEMOVEL. A coleta continua dependente das fontes públicas autorizadas e da rotina de orquestração existente.
