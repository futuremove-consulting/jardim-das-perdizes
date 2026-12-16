# Radar Imobiliário — Jardim das Perdizes

## Arquitetura

O projeto opera como **uma única orquestração semanal**, com **dois módulos analíticos independentes**:
- **Venda**: preços pedidos, oferta, R$/m² e histórico de venda.
- **Locação**: aluguel, encargos, custo mensal total, R$/m² e histórico de locação.

A coleta, normalização, identificação de condomínio, deduplicação e ingestão são compartilhadas sempre que tecnicamente possível. Análises, amostras, rankings, snapshots e séries históricas permanecem separados por operação. A síntese consolidada compara os mercados sem misturar denominadores.

## Escopo

Todos os condomínios cadastrados no projeto, todas as metragens, tipologias e configurações, imóveis novos e usados; venda e locação residencial. O cadastro canônico segue `src/data/condominiums.ts` e `docs/apto-condominium-reference.md`.

## Fontes e responsabilidades

1. **Captei**: anúncios de terceiros e, conforme disponibilidade da API, anúncios ativos/inativos e histórico.
2. **VISTA/Loft CRM**: inventário próprio e preços da carteira, identificados separadamente do mercado aberto.
3. **Portais e imobiliárias**: fontes públicas complementares e auditáveis.
4. **Supabase**: destino operacional recomendado para dados normalizados, observações, deduplicação e histórico.
5. **GitHub**: código, documentação, metodologia, snapshots e relatórios versionados; não deve ser o banco transacional definitivo.
6. **EEMOVEL**: CRM; não é fonte de preço de mercado sem evidência verificável.

Credenciais e tokens nunca devem ser commitados. Não afirmar acesso ou sincronização sem teste bem-sucedido.

## Processo semanal

1. Executar uma única orquestração.
2. Coletar venda e locação em uma passagem coordenada; reaproveitar conexões e metadados.
3. Normalizar anúncios e atribuir `operation_type=sale|rent`.
4. Identificar condomínio com evidência; itens incertos ficam em fila de revisão.
5. Deduplicar por fonte/ID e sinais cruzados, sem fundir casos ambíguos automaticamente.
6. Persistir observações cumulativas e alterações; ausência em uma coleta significa “não localizado”, não imóvel vendido/alugado.
7. Calcular indicadores independentes de venda e locação, sempre com amostra e cobertura.
8. Atualizar dois relatórios e produzir síntese consolidada.
9. Criar snapshots datados e registrar limitações/erros.

## Modelo lógico de dados

| Entidade | Finalidade |
|---|---|
| `condominiums` | Cadastro canônico dos condomínios |
| `listings` | Anúncio canônico, incluindo `operation_type` |
| `listing_observations` | Observação por anúncio e data de coleta |
| `listing_sources` | Fonte, IDs externos, URLs e evidências |
| `market_snapshots` | Indicadores agregados por data/operação/segmento |
| `review_queue` | Anúncios sem identificação confiável ou com conflito |

Segmentar por condomínio, torre quando comprovada, condição (novo/usado/não identificado), tipologia, dormitórios, suítes, vagas e faixas de área útil. Manter preço pedido, preço de carteira e preço fechado em categorias distintas.

## Persistência e diretórios

- `vendas/`: CSV de contingência, ranking e histórico exclusivo de venda.
- `locacao/`: CSV de contingência, ranking e histórico exclusivo de locação.
- `historico/`: snapshots da síntese integrada.
- Supabase, quando configurado, é a base operacional central; CSVs no GitHub são fallback versionado/exportação, não substituto de banco.

## Regras de qualidade

- Informar n, cobertura por condomínio/fonte e data de corte.
- Nunca misturar venda e locação em estatísticas.
- Não confundir anúncio com transação fechada.
- Locação: discriminar aluguel, condomínio e IPTU; custo total somente quando os componentes estiverem disponíveis.
- Não inferir condomínio apenas pelo bairro.
- Não preencher dados ausentes por estimativa.
- Não apresentar estatística de amostra insuficiente sem ressalva.
- Cumprir termos das fontes e LGPD.
