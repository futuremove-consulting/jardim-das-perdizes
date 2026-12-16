# Modelo de dados — Jardim das Perdizes Broker

## 1. Princípios

- PostgreSQL/Supabase como persistência operacional-alvo.
- IDs internos UUID; IDs externos preservados em campos próprios.
- Valores monetários em numeric/decimal, nunca float.
- Datas em timestamptz para eventos de coleta; datas civis em date quando apropriado.
- Observações históricas imutáveis; atualização do anúncio canônico não apaga o passado.
- Campos desconhecidos permanecem NULL; nunca estimar silenciosamente.
- Cada valor relevante deve preservar fonte, data e evidência.
- Venda e locação usam a mesma estrutura de anúncio, discriminada por `operation_type`, mas análises e snapshots permanecem separados.

## 2. Entidades propostas

Este é o contrato lógico aprovado para implementação. **Não significa que as tabelas já existam no Supabase.**

### `condominiums`
- `id` uuid PK
- `slug` text UNIQUE NOT NULL
- `name` text NOT NULL
- `address` text NULL
- `is_in_scope` boolean NOT NULL DEFAULT true
- `source` text NULL
- `verified_at` date NULL
- `created_at`, `updated_at` timestamptz

A lista inicial deve reconciliar os nove registros de `src/data/condominiums.ts`. Não duplicar nomes com variações de grafia; manter slug estável.

### `listings`
Registro canônico de anúncio/unidade observada.
- `id` uuid PK
- `operation_type` text CHECK IN ('sale','rent')
- `property_type` text
- `condominium_id` uuid FK NULL até identificação confiável
- `tower` text NULL
- `unit_reference` text NULL (somente se pública e permitida)
- `property_condition` text CHECK IN ('new','used','unknown')
- `bedrooms`, `suites`, `bathrooms`, `parking_spots` integer NULL
- `usable_area_m2`, `total_area_m2` numeric NULL
- `layout_type` text NULL
- `currency` char(3) DEFAULT 'BRL'
- `asking_price_brl` numeric NULL (venda)
- `asking_rent_brl` numeric NULL (locação)
- `condo_fee_brl`, `iptu_brl` numeric NULL
- `status` text CHECK IN ('active','inactive','not_seen','unknown')
- `first_seen_at`, `last_seen_at`, `removed_at` timestamptz NULL
- `dedupe_group_id` uuid NULL
- `evidence_grade` text NULL
- `created_at`, `updated_at` timestamptz

Constraint de domínio: venda usa preço de venda; locação usa aluguel. Não preencher o campo de uma operação com valor da outra. Índices em `operation_type`, `condominium_id`, `status`, `usable_area_m2`.

### `listing_sources`
Uma linha por origem externa associada ao anúncio:
- `id` uuid PK
- `listing_id` uuid FK NOT NULL
- `source_name` text NOT NULL
- `source_listing_id` text NULL
- `canonical_url` text NOT NULL
- `first_seen_at`, `last_seen_at` timestamptz
- `source_status` text NULL
- `created_at`, `updated_at` timestamptz

Índice único parcial por `source_name + source_listing_id` quando o ID estiver presente. URLs não devem ser tratadas como identidade perfeita.

### `listing_observations`
Histórico append-only por anúncio e rodada:
- `id` uuid PK
- `listing_id` uuid FK NOT NULL
- `run_id` uuid NOT NULL
- `observed_at` timestamptz NOT NULL
- `asking_price_brl`, `asking_rent_brl`, `condo_fee_brl`, `iptu_brl` numeric NULL
- `usable_area_m2` numeric NULL
- `status` text NOT NULL
- `raw_attributes` jsonb NOT NULL DEFAULT '{}'
- `evidence_url` text NULL
- `created_at` timestamptz

Unique `(listing_id, run_id)` para idempotência. Nunca atualizar observações passadas para refletir preço atual.

### `radar_runs`
- `id` uuid PK
- `started_at`, `finished_at` timestamptz
- `status` text CHECK IN ('running','partial','succeeded','failed')
- `methodology_version` text NOT NULL
- `source_summary` jsonb NOT NULL DEFAULT '{}'
- `records_seen`, `records_normalized`, `records_persisted` integer DEFAULT 0
- `error_summary` text NULL

### `market_snapshots`
- `id` uuid PK
- `run_id` uuid FK NOT NULL
- `operation_type` text CHECK IN ('sale','rent')
- `condominium_id` uuid FK NULL
- `property_condition` text NULL
- `typology_key` text NULL
- `area_min_m2`, `area_max_m2` numeric NULL
- `sample_size` integer NOT NULL
- `price_median_brl`, `price_mean_brl`, `price_p25_brl`, `price_p75_brl` numeric NULL
- `price_per_m2_median_brl` numeric NULL
- `rent_median_brl`, `rent_per_m2_median_brl` numeric NULL
- `coverage` jsonb NOT NULL DEFAULT '{}'
- `created_at` timestamptz

O código de agregação deve validar que métricas de venda só recebem `sale` e métricas de aluguel só recebem `rent`. Se a tipologia/amostra não permitir comparação, não gerar agregado enganoso.

### `review_queue`
- `id` uuid PK
- `run_id` uuid FK NULL
- `source_name`, `source_listing_id`, `url`
- `reason` text NOT NULL
- `candidate_condominiums` jsonb NULL
- `status` text CHECK IN ('pending','resolved','dismissed')
- `resolution_notes` text NULL
- timestamps

## 3. Leads

A tabela `leads` é citada no README do projeto como destino de formulários. O schema efetivo, política de acesso, consentimento, retenção e código de gravação precisam ser auditados antes de declarar a integração implementada. Não reutilizar a tabela de leads para anúncios do Radar.

Campos mínimos a definir na especificação de leads: origem, intenção, dados de contato estritamente necessários, consentimento/finalidade, timestamp, status, referência de imóvel/condomínio e trilha de atualização. PII deve ter acesso restrito e retenção definida.

## 4. RLS e segurança

- Habilitar RLS em tabelas expostas pela API.
- Escrita do Radar apenas por processo server-side autenticado, usando segredo não exposto.
- Não habilitar leitura pública de anúncios brutos, fontes privadas, logs, review queue ou leads.
- Dados agregados públicos exigem uma view/endpoint explicitamente aprovado, com limiar mínimo de amostra e remoção de identificadores.
- Nunca usar service role no navegador.
- Aplicar privilégios mínimos; não presumir que esconder tabela na UI substitui RLS.

## 5. Idempotência e consistência

- Toda execução recebe `run_id` estável.
- Reprocessar o mesmo lote não duplica observações (`listing_id + run_id`).
- Identidade da origem e identidade do anúncio canônico são conceitos distintos.
- Duplicidade incerta não deve provocar merge automático.
- Preço e status históricos são eventos; manter observações append-only.
- A transação de cada lote deve evitar estado parcialmente gravado sem marcação de execução parcial.

## 6. Métricas derivadas

- Preço por m² = preço de venda / área útil válida.
- Aluguel por m² = aluguel mensal pedido / área útil válida.
- Custo mensal total de locação = aluguel + condomínio + IPTU, apenas se todos os componentes estiverem disponíveis e na mesma periodicidade.
- Yield bruta anualizada estimada = aluguel mensal comparável × 12 / preço de venda comparável. Exibir como estimativa bruta, não rentabilidade líquida ou garantida.
- Mediana e quartis devem ser calculados sobre anúncios únicos após deduplicação, não sobre cada URL de portal.

## 7. Migrações

Cada mudança de schema deve ser versionada em `supabase/migrations/YYYYMMDDHHMMSS_descricao.sql`, revisada e aplicada primeiro em ambiente de desenvolvimento. A documentação e a migration devem ser atualizadas no mesmo PR/commit. Estado de aplicação precisa ser confirmado no projeto Supabase; arquivo SQL no GitHub não significa migration aplicada.


## 7. Schema físico aplicado — 16/12/2026

Projeto Supabase `jardim-das-perdizes`, ID `ynvsuqudefjgnydcpgdy`. Migrations:
- `supabase/migrations/20261216170000_market_radar_schema.sql`
- `supabase/migrations/20261216192000_radar_security_indexes.sql`

Tabelas reais: `condominiums`, `radar_runs`, `listings`, `listing_sources`, `listing_observations`, `market_snapshots`, `review_queue`. RLS nas sete; service_role é o papel operacional; anon/authenticated sem leitura. Nove slugs foram semeados.

Detalhes físicos que prevalecem sobre qualquer modelo lógico anterior:
- UNIQUE `(source_name, source_listing_id)` em listing_sources.
- UNIQUE `(listing_id, run_id)` em listing_observations e trigger que bloqueia UPDATE/DELETE.
- CHECK de segregação de preço em listings e CHECK de métricas por operação em market_snapshots.
- A tabela listing_observations ainda não tem CHECK equivalente de segregação de preço.
- review_queue é uma fila simples; não inventar tabela sources, listing_history ou radar_reports.
- Inspecionar os arquivos SQL antes de propor mudanças; schema futuro por migration aditiva.
