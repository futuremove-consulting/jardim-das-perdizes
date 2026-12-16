# Jardim das Perdizes — Módulo de Locação

Este módulo é parte do **Radar Imobiliário integrado**. A orquestração, coleta, normalização, deduplicação e persistência compartilhadas estão documentadas em [../README.md](../README.md). A execução semanal é única; este módulo mantém análise, indicadores, ranking, CSV e histórico próprios de locação.

## Escopo
Todos os condomínios do Jardim das Perdizes, todas as metragens, tipologias e configurações, imóveis novos e usados. Somente anúncios e inventário residencial para locação.

## Indicadores
- Quantidade de anúncios ativos únicos e variação semanal.
- Mediana, média e quartis do aluguel pedido por condomínio, tipologia, faixa de metragem e condição (novo/usado).
- Aluguel por m² com distribuição e amostra n.
- Aluguel, condomínio e IPTU discriminados; custo mensal total somente quando todos os componentes estiverem disponíveis.
- Novos anúncios, alterações de preço, não localizados e tempo observado no mercado quando mensurável.
- Yield bruto apenas quando houver amostras comparáveis de venda e locação, período consistente e metodologia declarada.

## Qualidade
Identificação do condomínio exige evidência explícita. Anúncios incertos ficam fora das estatísticas por condomínio. Deduplicar entre fontes preservando IDs e URLs; não fundir casos ambíguos. Ausência em uma coleta não prova locação. Sempre publicar n, cobertura e limitações. Não misturar tipologias ou áreas incomparáveis.

## Persistência
Atualizar `listings.csv` e `ranking-atual.md`; criar snapshots em `historico/YYYY-MM-DD.md` sem sobrescrever arquivos anteriores. O processo compartilhado está em [../README.md](../README.md).
