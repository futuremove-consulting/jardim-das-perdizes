# Arquitetura — Jardim das Perdizes Broker

## 1. Estado observado versus arquitetura-alvo

Este documento diferencia o que foi observado no repositório da arquitetura recomendada.

### Estado observado na auditoria de 16/12/2026
- Next.js App Router e TypeScript.
- Conteúdo estruturado em `src/data/`, incluindo `condominiums.ts`.
- CSS nativo com tokens de tema.
- Vitest/Testing Library, ESLint e Impeccable declarados no projeto.
- Deploy documentado na Vercel.
- README documenta `APP_MODE`, variáveis Supabase para persistência de leads e comportamento de produção.
- `package.json` não declara o SDK `@supabase/supabase-js` na versão consultada.
- Não foram localizados, por busca no índice do GitHub, migrations, schema do Radar ou cliente Supabase do Radar. Ausência em busca indexada não prova inexistência; é necessária inspeção local completa.
- Não há evidência nesta auditoria de conexão autenticada ou operação real no Supabase.

### Arquitetura-alvo
```
Site Next.js (público)
  ├── Conteúdo editorial e fichas
  ├── Formulários e WhatsApp
  └── Camada server-side de serviços
          └── Supabase (Postgres)
                ├── Leads
                ├── Referência de condomínios/unidades (quando migrado)
                └── Dados do Radar
                      
Orquestração semanal no ChatGPT
  ├── Coleta pública permitida (fase atual)
  ├── Normalização e deduplicação
  ├── Módulo Venda ─────┐
  ├── Módulo Locação ──┼── Supabase (persistência canônica)
  └── Relatórios ──────┴── GitHub (documentação, snapshots e código)

Integrações futuras:
  ├── VISTA: inventário próprio/carteira
  └── Captei: mercado de terceiros (fase posterior, fora do escopo atual)
```

## 2. Responsabilidades por camada

| Camada | Responsabilidade | Fonte de verdade |
|---|---|---|
| Apresentação | Páginas, fichas, formulários e navegação | Código Next.js |
| Conteúdo estático | Copy e dados editoriais versionados | `src/data/` + fonte/data |
| Aplicação/API | Validação, autorização, regras de negócio | Serviços server-side |
| Persistência | Leads, anúncios, observações, snapshots | Supabase Postgres, após validação |
| Orquestração | Execução recorrente de coleta e análise | Automação ChatGPT |
| Versionamento | Código, documentação, migrations e snapshots exportados | GitHub |
| Deploy | Build e hospedagem do site | Vercel |
| Analytics | Métricas de navegação e conversão | GA4, somente com configuração adequada |

## 3. Regra de fonte de verdade

- Cadastro editorial dos nove condomínios: atualmente `src/data/condominiums.ts`; futura migração deve preservar slug e proveniência.
- Inventário de imóveis próprios: VISTA somente após integração testada.
- Mercado aberto: fontes públicas permitidas na fase atual; Captei fica para fase futura.
- Leads: Supabase é o destino pretendido/documentado, mas implementação e conexão devem ser comprovadas.
- Histórico do Radar: Supabase é a base canônica pretendida; GitHub guarda snapshots e exportações, não substitui banco transacional.
- Conteúdo de site: código e documentação versionados.

## 4. Fluxo de coleta do Radar

1. Iniciar uma execução identificada por `run_id`, data de corte e versão da metodologia.
2. Carregar referência canônica de condomínios e configuração de fontes.
3. Consultar fontes públicas permitidas, sem Captei nesta fase.
4. Capturar URL, origem, horário, atributos e evidência.
5. Normalizar preço, área, operação e atributos.
6. Resolver condomínio e tipologia com evidência explícita; encaminhar dúvidas para revisão.
7. Deduplicar anúncios, mantendo vínculos entre registros de origem.
8. Gravar anúncio canônico e observações imutáveis no Supabase.
9. Recalcular snapshots separados para venda e locação.
10. Ler os dados gravados e validar contagens, chaves e totais.
11. Gerar relatórios e snapshots versionados no GitHub.
12. Registrar métricas da execução e status final.

**Regra de integridade:** só marcar uma execução como concluída quando gravação, leitura de conferência e geração dos resultados exigidos tiverem sucesso. Se falhar uma etapa, registrar estado parcial/falha e permitir retry idempotente.

## 5. Integração Supabase

A integração deve ser server-side. A chave de serviço nunca pode ser enviada ao browser, prefixada com `NEXT_PUBLIC_`, gravada no GitHub ou impressa em logs.

Componentes-alvo:
- cliente Supabase server-side;
- validação de variáveis de ambiente;
- migrations versionadas;
- políticas RLS por tabela;
- funções de repositório tipadas;
- health check de conexão sem exposição de segredos;
- testes de integração em ambiente não produtivo;
- logs estruturados com `run_id`.

Não executar migrations destrutivas automaticamente. Aplicar schema por migrations versionadas e revisar privilégios antes de habilitar dados reais.

## 6. Integrações externas

### VISTA
Contrato técnico em [../vista-integration.md](../vista-integration.md). Deve ser fonte de inventário próprio e carteira, separada de anúncios de mercado. Requer descoberta de campos (`listarcampos`) antes de consultas e credenciais server-side.

### Captei
Contrato técnico em [../captei-integration.md](../captei-integration.md). Está deliberadamente adiada. Não implementar, chamar ou exigir credenciais Captei nesta etapa.

### EEMOVEL
CRM/relacionamento. Não assumir que é fonte de dados de mercado nem que existe integração ativa.

## 7. Falhas e degradação

- Sem Supabase: não alegar persistência canônica; marcar a execução como não persistida e guardar apenas artefatos de diagnóstico permitidos.
- Sem fonte pública: não inventar cobertura; reportar coleta sem dados.
- Condomínio incerto: fila de revisão, fora das estatísticas por condomínio.
- Duplicidade ambígua: preservar anúncios separados e sinalizar revisão.
- GitHub indisponível: manter estado no banco e reprocessar publicação depois, se a persistência estiver disponível.
- Supabase indisponível: não apagar dados nem assumir sucesso com base em cache/CSV.


## 8. Implementação Radar confirmada em 16/12/2026

PR #1 mergeado em `main`, merge commit `f9a7d562b263aa887ea0f4176bd60ba1a43649c7`.

```text
Orquestração ChatGPT (coleta/normalização ainda não integrada ao deploy)
  -> POST /api/radar/runs (Bearer RADAR_INGEST_TOKEN)
  -> src/app/api/radar/runs/route.ts (Node)
  -> src/lib/radar/persistence.ts (fetch REST/PostgREST)
  -> Supabase: condominiums, radar_runs, listings, listing_sources,
     listing_observations, market_snapshots, review_queue
  -> verifyRadarRun (read-after-write)
  -> publicação de relatórios GitHub (a implementar)
```

Arquivos implementados:
- `src/lib/radar/types.ts`: contrato TypeScript.
- `src/lib/radar/persistence.ts`: resolução de condomínio, upserts, observações idempotentes append-only, snapshots e leitura posterior.
- `src/app/api/radar/runs/route.ts`: autenticação Bearer e endpoint.
- `src/lib/radar/persistence.test.ts`, `src/app/api/radar/runs/route.test.ts`: testes Vitest.
- `supabase/migrations/*`: duas migrations aplicadas.
- `supabase/tests/radar_schema_smoke.sql`: smoke test rollback-only.

A integração usa PostgREST via fetch, sem SDK supabase-js. Secrets server-only: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, RADAR_INGEST_TOKEN.

Limitações observadas no código atual: validação do payload apenas por type assertion (sem schema runtime); escrita sequencial sem transação de lote; `persistRadarRun` marca succeeded antes do read-after-write; verificação não reconcilia todos os listings/valores/relacionamentos; endpoint não coleta nem calcula métricas. Adaptadores, motor analítico, publisher GitHub e E2E real continuam pendentes. Ver RADAR_MASTER_SPEC.md.
