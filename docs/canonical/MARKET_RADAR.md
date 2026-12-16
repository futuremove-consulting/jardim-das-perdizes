# Especificação funcional — Radar Imobiliário

## 1. Organização

Um único Radar Imobiliário, uma orquestração semanal, uma camada de coleta/normalização compartilhada e dois módulos independentes:
- Venda.
- Locação.

A coleta pode reutilizar fontes, consultas e processos comuns, mas a classificação, estatística, série histórica e relatório devem permanecer segregados por `operation_type`.

## 2. Escopo

Todos os condomínios ativos no cadastro canônico do projeto, todas as metragens, plantas e configurações, imóveis novos e usados. Somente apartamentos residenciais em venda ou locação no Jardim das Perdizes.

A lista inicial conhecida tem nove condomínios em `src/data/condominiums.ts`. O cadastro de referência deve ser carregado de uma fonte canônica única e reconciliado com o banco.

## 3. Fontes nesta etapa

### Permitidas/previstas agora
- Portais públicos e sites de imobiliárias com acesso permitido, URL direta e data/hora.
- Inventário próprio manual somente se fornecido e validado, identificado como carteira própria.

### Fora desta etapa
- **Captei:** adiada por decisão de produto; não configurar, testar, exigir nem chamar nesta fase.
- **VISTA:** integração futura; só usar quando conexão e autenticação forem disponibilizadas e testadas.
- **EEMOVEL:** CRM; não é fonte pública de preço de mercado por si só.

A automação deve declarar a cobertura real. Não contornar bloqueios, paywalls, CAPTCHAs ou termos de uso. Se uma fonte não permitir coleta automatizada, usar apenas acesso manual/autorizado e registrar limitação.

## 4. Unidade de observação

Uma observação é um anúncio em uma fonte numa data/hora específica. Um imóvel pode ter várias fontes/anúncios. A entidade canônica do anúncio deve deduplicar esses registros sem perder a proveniência de cada fonte.

Campos essenciais:
- fonte, ID externo, URL, data de coleta;
- operação (sale/rent), status;
- condomínio confirmado, torre/unidade quando comprovados;
- condição (novo/usado/não identificado);
- área útil, dormitórios, suítes, banheiros, vagas, tipologia;
- preço pedido (venda) ou aluguel mensal pedido;
- condomínio e IPTU;
- evidência, observações e grupo de deduplicação.

## 5. Normalização e classificação

- Identificar condomínio por endereço, nome, torre ou evidência documental confiável; bairro sozinho não basta.
- Não inferir torre, unidade ou condição do imóvel sem evidência.
- Converter valores para BRL e área para m² preservando valor original quando necessário.
- Distinguir aluguel, condomínio, IPTU e custo total.
- Distinguir preço pedido, preço de carteira e preço fechado.
- Manter atributos desconhecidos como desconhecidos.

## 6. Deduplicação

Ordem de evidência:
1. ID estável da fonte.
2. URL canonicalizada.
3. Endereço/condomínio e atributos físicos.
4. Fotos, texto e outros sinais auxiliares, respeitando LGPD e termos.

Casos ambíguos não são fundidos automaticamente. Manter vínculos e encaminhar à revisão.

## 7. Histórico

Toda coleta gera observação datada. Preservar:
- primeiro e último avistamento;
- preço e alterações;
- status ativo/inativo;
- quando deixou de ser localizado;
- reaparições;
- origem e URL.

Ausência em uma coleta significa apenas “não localizado nesta rodada”. Não inferir que vendeu ou alugou.

## 8. Indicadores

### Venda
- anúncios ativos únicos;
- preço pedido mediano, média, P25 e P75;
- R$/m² mediano e quartis;
- indicadores por condomínio, tipologia, faixa de metragem e condição;
- variação semanal e mudanças individuais.

### Locação
- anúncios ativos únicos;
- aluguel pedido mediano, média, P25 e P75;
- aluguel/m²;
- condomínio e IPTU separados;
- custo mensal total apenas com todos os componentes;
- indicadores por condomínio, tipologia, faixa de metragem e condição;
- variação semanal e mudanças individuais.

### Regras estatísticas
- Sempre exibir n e cobertura.
- Não comparar faixas de área ou tipologias heterogêneas.
- Marcar amostra pequena e suprimir conclusão forte.
- Não usar média isolada como referência de preço.
- Não confundir mudança na composição da oferta com valorização do mesmo imóvel.
- Yield é estimativa bruta e requer pares comparáveis e período coerente.

## 9. Relatórios e artefatos

A cada rodada bem-sucedida:
- ranking atual de venda;
- ranking atual de locação;
- snapshot histórico de venda;
- snapshot histórico de locação;
- síntese consolidada;
- log da execução com cobertura, erros, métricas e referência de commit.

Diretórios:
- `market-radar/vendas/`
- `market-radar/locacao/`
- `market-radar/historico/`

O CSV no GitHub é exportação/fallback e artefato auditável; o Supabase é a persistência operacional pretendida.

## 10. Critérios de aceite do fluxo

Uma rodada só pode ser marcada como concluída quando:
1. fontes efetivamente consultadas estiverem identificadas;
2. os dados tiverem sido normalizados;
3. duplicidades e incertezas estiverem tratadas;
4. venda e locação estiverem segregadas;
5. observações e snapshots tiverem sido persistidos no Supabase;
6. leitura posterior confirmar os registros gravados;
7. os dois relatórios e a síntese tiverem sido gerados;
8. o histórico anterior permanecer preservado;
9. o commit dos artefatos GitHub tiver sido confirmado.

Sem Supabase conectado, a rodada não pode ser classificada como fluxo fim a fim validado.


## Implementação confirmada e backlog — 16/12/2026

A persistência Supabase e endpoint autenticado foram mergeados pelo PR #1. O endpoint recebe anúncios/snapshots normalizados; não faz scraping nem cálculo. Não há adaptadores de fontes, deduplicador, motor analítico ou publisher GitHub comprovados. O schema está aplicado no projeto Supabase existente e as sete tabelas foram auditadas com RLS. Consulte [RADAR_MASTER_SPEC.md](./RADAR_MASTER_SPEC.md) para o mapa completo e [RADAR_AGENT_BACKLOG.md](./RADAR_AGENT_BACKLOG.md) para épicos/tarefas.
