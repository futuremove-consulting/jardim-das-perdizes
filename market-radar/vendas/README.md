# Jardim das Perdizes — Radar de Venda

## Objetivo e escopo
Monitorar semanalmente preços anunciados e oferta de apartamentos em **todos os condomínios do Jardim das Perdizes**, todas as metragens, tipologias e configurações, imóveis novos e usados. Este radar cobre exclusivamente preços anunciados e oferta de venda, com inventário próprio separado do mercado de terceiros.. O radar de venda e o radar de locação são independentes, com metodologia e séries históricas próprias.

## Hierarquia e fontes
1. **VISTA/Loft CRM**: inventário próprio/canônico e preços efetivos dos imóveis da carteira. Não confundir com preço pedido de terceiros.
2. **Captei Listings API**: principal fonte estruturada de anúncios de terceiros, ativos e inativos. Filtros São Paulo/Perdizes/Jardim das Perdizes; separar business_type sale/rent. API somente leitura. Autenticação server-side via CAPTEI_TOKEN e CAPTEI_USER_KEY; nunca gravar segredos no GitHub.
3. **Portais e imobiliárias**: VivaReal/Zap, QuintoAndar, Imovelweb, Chaves na Mão, OLX e sites de imobiliárias/incorporadoras como fontes complementares e auditoria de cobertura. Registrar URL individual, data e disponibilidade.
4. **Supabase**: destino canônico futuro para observações estruturadas, histórico e deduplicação; manter compatibilidade com o modelo já definido no projeto.
5. **EEMOVEL**: CRM/relacionamento; não usar como fonte de preço de mercado sem evidência verificável.

## Classificação de evidência
- Preço anunciado: preço pedido público; não é preço de fechamento.
- Preço de carteira: preço registrado no VISTA; identificar como inventário próprio.
- Preço fechado: somente quando houver evidência documental/CRM de transação concluída.
- Aluguel total: discriminar aluguel, condomínio e IPTU; calcular custo mensal total apenas quando os três componentes estiverem disponíveis.
- Novo/usado: classificar somente com evidência; caso contrário “não identificado”.
- Dados ausentes: NA; nunca estimar ou inventar.

## Unidade de análise e normalização
Uma observação por anúncio por data de coleta. Campos mínimos: source, source_listing_id, url, collected_at, status, condominium, tower, unit_reference (quando pública e permitida), property_condition (new/used/unknown), bedrooms, suites, bathrooms, parking_spots, usable_area_m2, layout/type, asking_price_brl, condo_fee_brl, iptu_brl, price_per_m2, total_monthly_cost_brl (locação), description, first_seen_at, last_seen_at, removed_at, dedupe_group_id, evidence_grade, notes.
Não inferir condomínio apenas por bairro quando o endereço/título não permitir identificação confiável. Manter anúncios sem correspondência em fila de revisão, não misturar com o conjunto confirmado.

## Deduplicação e histórico
Deduplicar por ID da fonte; entre portais, usar URL canonicalizada, endereço/condomínio, área, dormitórios, vagas, fotos e similaridade textual. Não fundir automaticamente quando houver dúvida. Preservar alterações de preço, status ativo/inativo, reaparições e anúncios removidos. A ausência em uma coleta não prova que o imóvel foi vendido ou alugado; registrar “não localizado nesta rodada”.

## Indicadores semanais
- Quantidade de anúncios ativos únicos e variação vs. semana anterior.
- Mediana, média e quartis de preço pedido por condomínio, tipologia, metragem e condição (novo/usado).
- R$/m² (mediana e quartis), com faixas de área comparáveis.
- Distribuição por dormitórios, suítes, vagas e metragem.
- Novos anúncios, alterações de preço, retirados/não localizados e tempo observado no mercado quando possível.
- Para locação: aluguel anunciado, condomínio, IPTU e custo mensal total separadamente; yield bruta apenas quando houver denominador de preço de venda comparável e período de aluguel coerente.
- Comparações entre condomínios somente com amostra mínima divulgada. Informar n e não publicar estatística de amostra insuficiente.

## Relatório e QA
Relatório com data de corte, cobertura por condomínio e fonte, amostra n, metodologia, indicadores, mudanças relevantes, outliers verificados e links de anúncios representativos. Separar claramente preço pedido, preço de carteira e preço efetivamente transacionado. Informar limitações de cobertura e anúncios duplicados prováveis. Não extrapolar para todos os condomínios se a coleta cobriu apenas parte.

## Operação e persistência
- Repositório: futuremove-consulting/jardim-das-perdizes, branch main.
- Documentação e snapshots em `market-radar/`; base CSV versionada enquanto Supabase não estiver operacional.
- Cada execução lê este README e o histórico anterior, coleta, deduplica, compara, atualiza base e relatório, cria snapshot datado e faz commit. Nunca sobrescrever histórico.
- Quando Supabase/Captei/VISTA não estiverem acessíveis, declarar a falha e usar somente fontes públicas verificáveis; não alegar cobertura integral.
- Segredos e dados pessoais de proprietários/anunciantes não devem ser armazenados em relatórios públicos. Respeitar termos das fontes e LGPD.
