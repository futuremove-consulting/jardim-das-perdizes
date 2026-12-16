# Jardim das Perdizes — Módulo de Venda

Este módulo é parte do **Radar Imobiliário integrado**. A orquestração, coleta, normalização, deduplicação e persistência compartilhadas estão documentadas em [../README.md](../README.md). A execução semanal é única; este módulo mantém análise, indicadores, ranking, CSV e histórico próprios de venda.

## Escopo
Todos os condomínios do Jardim das Perdizes, todas as metragens, tipologias e configurações, imóveis novos e usados. Somente anúncios e inventário residencial para venda.

## Indicadores
- Quantidade de anúncios ativos únicos e variação semanal.
- Mediana, média e quartis do preço pedido por condomínio, tipologia, faixa de metragem e condição (novo/usado).
- R$/m² com distribuição e amostra n.
- Distribuição por dormitórios, suítes, vagas e metragem.
- Novos anúncios, alterações de preço, não localizados e tempo observado no mercado quando mensurável.
- Preço pedido, preço de carteira e preço efetivamente fechado em categorias distintas.

## Qualidade
Identificação do condomínio exige evidência explícita. Anúncios incertos ficam fora das estatísticas por condomínio. Deduplicar entre fontes preservando IDs e URLs; não fundir casos ambíguos. Ausência em uma coleta não prova venda. Sempre publicar n, cobertura e limitações. Não misturar tipologias ou áreas incomparáveis.

## Persistência
Atualizar `listings.csv` e `ranking-atual.md`; criar snapshots em `historico/YYYY-MM-DD.md` sem sobrescrever arquivos anteriores. O processo compartilhado está em [../README.md](../README.md).
