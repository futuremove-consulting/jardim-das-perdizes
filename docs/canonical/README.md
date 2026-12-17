# Documentação canônica — Jardim das Perdizes Broker

> Documento mestre do produto. Esta pasta concentra a definição oficial de produto, arquitetura, dados, operação, integrações e decisões. Em caso de divergência, prevalece a documentação canônica mais recente, respeitando as decisões registradas em ADRs.

## Documentos

| Documento | Conteúdo |
|---|---|
| [PRODUCT.md](./PRODUCT.md) | Visão, posicionamento, usuários, jornadas, escopo e princípios |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Arquitetura lógica, componentes, integrações e fluxos |
| [DATA_MODEL.md](./DATA_MODEL.md) | Modelo conceitual, entidades, campos, integridade e governança |
| [MARKET_RADAR.md](./MARKET_RADAR.md) | Especificação funcional dos radares de venda e locação |
| [MARKET_PRICES_V2.md](./MARKET_PRICES_V2.md) | Market and Prices page design, aggregate data contract and fixture acceptance |
| [OPERATIONS.md](./OPERATIONS.md) | Ambientes, configuração, segurança, rotina, observabilidade e QA |
| [STATUS_AND_ROADMAP.md](./STATUS_AND_ROADMAP.md) | Estado comprovado, pendências, critérios de aceite e roadmap |
| [DECISIONS.md](./DECISIONS.md) | Decisões arquiteturais e premissas registradas |

## Hierarquia de fontes

1. Código e testes executáveis definem o comportamento efetivamente implementado.
2. Esta documentação canônica define o comportamento aprovado e a arquitetura-alvo.
3. Documentos de integração especializados detalham contratos de fornecedores (VISTA, Captei etc.).
4. Documentos de pesquisa e referências externas são insumos, não fonte operacional de verdade.

Quando código e especificação divergirem, registrar a divergência em STATUS_AND_ROADMAP.md e corrigir um dos lados. Não declarar funcionalidade pronta apenas porque está documentada.

## Estado atual — auditoria documental de 16/12/2026

- O repositório contém um site Next.js/TypeScript para o Jardim das Perdizes Broker.
- O diretório de condomínios possui nove registros em `src/data/condominiums.ts`.
- Os dois módulos do Radar Imobiliário têm estrutura documental e CSVs vazios com cabeçalhos.
- A rotina semanal do Radar foi consolidada, mantendo relatórios de venda e locação separados. A consolidação da rotina não comprova execução nem validação do fluxo ponta a ponta.
- Captei está deliberadamente fora desta etapa.
- A integração Radar/Supabase foi mergeada em `main` pelo PR #1 (merge commit `f9a7d562b263aa887ea0f4176bd60ba1a43649c7`).
- O projeto `jardim-das-perdizes` (`ynvsuqudefjgnydcpgdy`) foi auditado ACTIVE_HEALTHY; duas migrations aplicadas; sete tabelas com RLS; nove condomínios carregados; smoke test SQL rollback-only aprovado.
- A integração usa REST/PostgREST por `fetch` server-side; não usa `@supabase/supabase-js`.
- Schema e persistência base estão implementados. `SUPABASE_URL` e `RADAR_INGEST_TOKEN` estão configurados em Vercel Production; `SUPABASE_SERVICE_ROLE_KEY` permanece ausente. Coleta automatizada, motor de métricas e publicação de relatórios ainda não foram comprovados.
- O Radar completo ponta a ponta permanece **não validado**. GitHub/CSV não substituem o banco transacional.

## Regra de atualização

Toda mudança de escopo, arquitetura, modelo de dados, integração ou processo deve atualizar o documento canônico correspondente no mesmo conjunto de alterações do código/migração. Manter este índice e STATUS_AND_ROADMAP.md atualizados. Nunca registrar segredos, PII desnecessária ou credenciais em documentação.


## Especificação técnica do Radar
- [RADAR_MASTER_SPEC.md](./RADAR_MASTER_SPEC.md): arquitetura, fluxo, contratos, entidades, indicadores, segurança, operação e estado implementado.
- [RADAR_AGENT_BACKLOG.md](./RADAR_AGENT_BACKLOG.md): épicos, sequência e instruções para Instinct.

Código e migrations são a fonte do comportamento efetivamente implantado; a especificação separa explicitamente implementação de arquitetura-alvo. Atualizar documentação no mesmo PR de cada mudança.
