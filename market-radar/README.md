# Radares de mercado — Jardim das Perdizes

Dois radares independentes, com coleta semanal e histórico versionado:

- **Venda:** `market-radar/vendas/`
- **Locação:** `market-radar/locacao/`

## Escopo imobiliário
Todos os 9 condomínios do diretório atual do projeto, sem restringir metragem, planta ou configuração; imóveis novos e usados:
1. Reserva Manacá
2. Bosque Jequitibá
3. Bosque Araucária
4. Recanto Jacarandá
5. Reserva Figueiras
6. Sequoia
7. Bosque Cerejeiras
8. Reserva Flamboyant
9. Recanto Oliveiras

A lista é a referência atual do site (`src/data/condominiums.ts`) e deve ser revisitada se o cadastro canônico for atualizado. Anúncios de imóveis fora desses condomínios não entram nos indicadores específicos do bairro, mas podem ficar em uma fila separada de correspondência incerta.

## Fontes e arquitetura
- **Captei:** principal fonte estruturada de anúncios de terceiros, com histórico ativo/inativo. Requer `CAPTEI_TOKEN` e `CAPTEI_USER_KEY`, server-side.
- **VISTA/Loft CRM:** inventário próprio e preço de carteira, sem confundir com mercado externo. Requer `VISTA_API_KEY` e tenant/base válidos.
- **Supabase:** destino canônico planejado para dados normalizados e observações históricas.
- **Portais públicos:** fontes complementares para auditoria de cobertura e coleta manual/automatizada permitida.
- **EEMOVEL:** CRM, não fonte de preço de mercado por si só.

## Estado das integrações
A documentação técnica das APIs existe no repositório. A criação dos radares não comprova que as credenciais Captei, VISTA ou Supabase estejam configuradas. Enquanto não houver teste autenticado bem-sucedido, os relatórios devem declarar a limitação e usar fontes públicas verificáveis como fallback. Não registrar tokens ou chaves em GitHub, prompts ou relatórios.

## Operação
Coleta semanal separada: venda às segundas-feiras e locação às terças-feiras, com horário-alvo flexível pela manhã (America/Sao_Paulo). Cada radar mantém sua própria base CSV, relatório atual e snapshots. Os dois usam os mesmos critérios de deduplicação, cobertura, qualidade de evidência e rastreabilidade.

## Interpretação
Preço anunciado é preço pedido, não preço de fechamento. Na locação, aluguel, condomínio e IPTU são campos distintos. R$/m² só deve ser comparado entre unidades com atributos e faixas de área razoavelmente homogêneos. Toda estatística informa data de corte, amostra e cobertura.
