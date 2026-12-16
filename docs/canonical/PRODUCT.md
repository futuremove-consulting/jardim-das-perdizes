# Especificação de produto — Jardim das Perdizes Broker

## 1. Visão

O Jardim das Perdizes Broker é um hub digital especializado no bairro Jardim das Perdizes, em São Paulo. Combina conteúdo local verificado, apresentação dos condomínios, orientação imobiliária e canais de conversão com uma operação de inteligência de mercado para venda e locação residencial.

O produto tem duas superfícies relacionadas:
- **Experiência pública:** site editorial/comercial para pessoas que desejam morar, trabalhar, investir, vender ou alugar no bairro.
- **Inteligência interna:** Radar Imobiliário para acompanhar oferta e preços de apartamentos nos condomínios do Jardim das Perdizes.

O site público e o Radar compartilham domínio de negócio e dados de referência, mas não devem compartilhar indiscriminadamente dados privados ou dados brutos de fontes.

## 2. Proposta de valor

Ajudar clientes a tomar decisões imobiliárias com informação local organizada, verificável e contextualizada; apoiar a consultoria/corretagem com uma visão recorrente e rastreável do mercado.

Princípios:
- Fidelidade factual: não inventar unidades, torres, preços, disponibilidade, transações ou características.
- Evidência e data: toda informação dinâmica deve ter fonte, data de coleta/verificação e nível de confiança.
- Separação entre oferta pública, carteira própria e transações concluídas.
- Clareza sobre cobertura, amostra e limitações.
- Conversão consultiva, sem prometer avaliação formal ou disponibilidade sem validação.
- Privacidade e minimização de dados pessoais.

## 3. Públicos e jornadas

| Jornada | Intenção | Resultado esperado |
|---|---|---|
| Morar | Entender bairro, condomínios e custo de compra | Conteúdo, comparação e contato consultivo |
| Trabalhar | Encontrar salas comerciais e lajes | Descoberta de opções comerciais e contato |
| Investir | Avaliar renda de locação e revenda | Dados, custos, riscos e contato |
| Vender ou alugar | Entender posicionamento do próprio imóvel | Solicitação de avaliação e atendimento |
| Pesquisa interna | Acompanhar mercado residencial | Relatórios de venda e locação e histórico |

## 4. Estrutura pública conhecida

O README do repositório descreve hubs:
- `/para-morar/`
- `/para-trabalhar/`
- `/para-investir/`
- `/venda-ou-alugue/`

E Guias do Bairro:
- escolas;
- bares e restaurantes;
- saúde;
- transporte e mobilidade;
- comércio e serviços;
- lazer e cultura;
- segurança;
- pet-friendly.

Há fichas de condomínio sob `/condominios/[slug]/` e fichas comerciais associadas a TIME Office/TIME Corporate. A lista de rotas deve ser reconciliada periodicamente com o código e sitemap.

## 5. Escopo do Radar Imobiliário

Monitorar todos os condomínios cadastrados como parte do Jardim das Perdizes, todas as metragens, tipologias e configurações, imóveis novos e usados, nas operações:
- venda residencial;
- locação residencial.

É uma única operação de coleta/orquestração semanal, com dois módulos analíticos independentes. Cada módulo mantém métricas, ranking, histórico e relatório próprios. Uma síntese integrada pode comparar os mercados sem misturar universos ou denominadores.

### Fora do escopo nesta etapa
- Integração Captei: explicitamente adiada para etapa futura.
- Integração VISTA: não considerar ativa até conexão e autenticação testadas.
- Sincronização com EEMOVEL: não aprovada como fonte de preço de mercado.
- Inferir que anúncio removido foi vendido ou alugado.
- Tratar preço anunciado como preço efetivamente negociado.
- Usar dados do portal apto.vc como fonte de preço; é referência estrutural/editorial, não fonte de dados autoritativa.

## 6. Indicadores do Radar

### Venda
- quantidade de anúncios únicos ativos;
- preço pedido mediano, médio e quartis;
- preço por m²;
- distribuição por condomínio, tipologia, faixa de área, dormitórios, suítes e vagas;
- novos anúncios, mudanças de preço e anúncios não localizados;
- tempo observado no mercado, somente quando houver histórico suficiente.

### Locação
- quantidade de anúncios únicos ativos;
- aluguel pedido mediano, médio e quartis;
- aluguel por m²;
- condomínio e IPTU em campos separados;
- custo mensal total quando os componentes estiverem disponíveis;
- distribuição por condomínio, tipologia e faixa de área;
- novos anúncios, mudanças de preço e anúncios não localizados;
- yield bruto somente com amostras comparáveis de venda e locação, com método explícito.

Toda estatística deve exibir data de corte, n, cobertura, fonte e ressalvas. Não divulgar percentis ou médias de amostra insuficiente sem qualificação.

## 7. Conversão e leads

A documentação do produto descreve duas portas de conversão:
1. formulário de qualificação;
2. WhatsApp com mensagem contextual pré-preenchida.

Consentimento e finalidade devem ser claros. Não colocar PII em URLs, logs ou analytics. O ciclo de vida do lead, status, atribuição e integração com CRM precisa ser implementado e testado antes de ser considerado operacional.

## 8. Métricas de produto

### Site
- tráfego orgânico por hub e ficha;
- cobertura de indexação e desempenho de SEO;
- conversão de visitas em contatos;
- taxa de conclusão de formulário;
- cliques para WhatsApp;
- qualidade/origem dos leads, se mensurável com consentimento.

### Radar
- cobertura dos condomínios cadastrados;
- anúncios únicos por operação;
- percentual de anúncios com identificação confiável;
- taxa de duplicidade detectada;
- percentual com área e preço válidos;
- variação semanal de preços e oferta;
- completude de histórico;
- taxa de sucesso de ingestão e persistência.

## 9. Critérios de sucesso

O produto é confiável quando:
- dados publicados possuem fonte, data e proveniência;
- o site não expõe dados sem validação;
- venda e locação não são misturadas;
- o Radar mantém histórico sem sobrescrita;
- falhas de coleta ou banco são visíveis;
- relatórios informam cobertura real, não presumida;
- testes automatizados cobrem normalização, deduplicação, cálculos e persistência.
