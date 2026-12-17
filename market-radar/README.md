# Radar Imobiliário — Jardim das Perdizes

## Arquitetura

Uma única orquestração semanal e uma camada compartilhada de coleta, normalização, identificação de condomínio e deduplicação. Dois módulos analíticos independentes:
- **Venda:** preço pedido, oferta, R$/m² e histórico de venda.
- **Locação:** aluguel, encargos, custo mensal total, R$/m² e histórico de locação.

A síntese consolidada compara os mercados sem misturar amostras, métricas ou denominadores.

A especificação canônica está em [docs/canonical/MARKET_RADAR.md](../docs/canonical/MARKET_RADAR.md); arquitetura e modelo de dados em [docs/canonical/ARCHITECTURE.md](../docs/canonical/ARCHITECTURE.md) e [docs/canonical/DATA_MODEL.md](../docs/canonical/DATA_MODEL.md).

## Escopo

Todos os condomínios cadastrados no projeto, todas as metragens, tipologias e configurações, imóveis novos e usados; venda e locação residencial. O cadastro de referência segue `src/data/condominiums.ts` e `docs/apto-condominium-reference.md`.

## Fontes e responsabilidades nesta etapa

1. **Portais e imobiliárias públicos:** fontes complementares permitidas e auditáveis. Registrar URL individual, fonte, data/hora e atributos comprovados; respeitar termos, robots, controles de acesso e LGPD.
2. **Inventário próprio:** somente quando fornecido e validado, claramente identificado como carteira própria.
3. **Supabase:** persistência operacional central pretendida para anúncios, observações, execuções e snapshots. O schema e persistência base foram implementados e validados; a coleta real, deploy/secrets, motor analítico e publicação ainda estão pendentes.
4. **GitHub:** código, documentação, migrations, metodologia, snapshots e relatórios versionados; não é banco transacional.
5. **VISTA/Loft CRM:** integração futura, não considerar ativa sem conexão e autenticação testadas.
6. **EEMOVEL:** CRM; não é fonte de preço de mercado sem evidência verificável.
7. **Captei:** explicitamente adiada para etapa futura. Não chamar API, exigir credenciais nem incluí-la como dependência nesta fase.

Credenciais e tokens nunca devem ser commitados. Não afirmar acesso, sincronização ou cobertura sem teste bem-sucedido.

## Processo semanal

1. Uma única execução coordenada de venda e locação.
2. Coletar apenas fontes permitidas e disponíveis, sem Captei nesta fase.
3. Normalizar anúncios e atribuir `operation_type=sale|rent`.
4. Identificar condomínio com evidência; itens incertos ficam em fila de revisão.
5. Deduplicar por fonte/ID e sinais cruzados, sem fundir casos ambíguos automaticamente.
6. Persistir observações cumulativas e alterações no Supabase quando conectado; ausência em uma coleta significa “não localizado”, não imóvel vendido/alugado.
7. Ler de volta e conferir os dados gravados.
8. Calcular indicadores independentes de venda e locação, sempre com amostra e cobertura.
9. Atualizar dois relatórios e produzir síntese consolidada.
10. Criar snapshots datados no GitHub e registrar limitações/erros.

## Modelo lógico

| Entidade | Finalidade |
|---|---|
| `condominiums` | Cadastro canônico dos condomínios |
| `listings` | Anúncio canônico, incluindo `operation_type` |
| `listing_sources` | Fontes, IDs externos, URLs e evidências |
| `listing_observations` | Observação imutável por anúncio e execução |
| `radar_runs` | Execuções, métricas, status e erros |
| `market_snapshots` | Indicadores agregados por data/operação/segmento |
| `review_queue` | Anúncios sem identificação confiável ou com conflito |

O contrato completo está em [docs/canonical/DATA_MODEL.md](../docs/canonical/DATA_MODEL.md). A documentação do modelo não significa que as tabelas já estejam aplicadas.

## Persistência e diretórios

- `vendas/`: CSV de contingência, ranking e histórico exclusivo de venda.
- `locacao/`: CSV de contingência, ranking e histórico exclusivo de locação.
- `historico/`: snapshots da síntese integrada.
- Supabase é a base operacional pretendida. CSVs no GitHub são exportações/fallback versionado, não substituto de banco.

## Regras de qualidade

- Informar n, cobertura por condomínio/fonte e data de corte.
- Nunca misturar venda e locação em estatísticas.
- Não confundir anúncio com transação fechada.
- Locação: discriminar aluguel, condomínio e IPTU; custo total somente quando os componentes estiverem disponíveis.
- Não inferir condomínio apenas pelo bairro.
- Não preencher dados ausentes por estimativa.
- Não apresentar estatística de amostra insuficiente sem ressalva.
- Não marcar fluxo como concluído sem persistência, leitura posterior e geração dos dois relatórios.
- Cumprir termos das fontes e LGPD.

## Estado operacional

Em 16/12/2026, PR #1 foi merged em main. Schema Supabase aplicado/auditado; sete tabelas com RLS, nove condomínios e smoke test SQL rollback-only aprovados. Persistência REST server-side e endpoint autenticado existem. A rotina semanal foi consolidada, mas o fluxo ponta a ponta não foi validado. Permanecem pendentes adaptadores, normalização, deduplicação, cálculo, provisionamento de `SUPABASE_SERVICE_ROLE_KEY`, publisher GitHub e primeira coleta automatizada completa. Ver [STATUS_AND_ROADMAP.md](../docs/canonical/STATUS_AND_ROADMAP.md) e [RADAR_SUPABASE_INTEGRATION.md](../docs/canonical/RADAR_SUPABASE_INTEGRATION.md).


## Primeira consulta exploratória — 16/12/2026

Foi persistida no Supabase uma amostra pública manual, não uma rotina automática completa:
- 4 anúncios de venda (ITBI SP) e 5 de locação (ZAP Imóveis).
- Run `e6f30b9a-26e1-4db0-a4b8-75b19e64a65a`, status `partial`.
- 9 listings, 9 fontes, 9 observações; 4 itens aguardando revisão de condomínio.
- Medianas da amostra: R$ 2,05 mi em venda (n=4) e R$ 9 mil/mês em locação (n=5).
- Nenhum snapshot ou ranking oficial foi publicado; área útil/total não comprovada e motor analítico/publisher pendentes.

Consulte [relatório de preflight](./preflight/2026-12-16.md). A coleta automatizada e a cobertura integral continuam pendentes; não interpretar esta amostra como retrato completo do mercado.
