# Jardim das Perdizes Broker

> Corretor independente e hub editorial especializado no bairro Jardim das
> Perdizes (Perdizes, São Paulo). Publica dados verificados com fonte e data,
> e conecta quem quer **morar, trabalhar, investir ou vender/alugar** com
> consultoria especializada local.

## Personas e navegação

O site é organizado por intenção — cada jornada tem um hub dedicado:

| Persona | Rota | Conteúdo |
|---|---|---|
| **Morar** | `/para-morar/` | Avaliação de bairro, condomínios e custo para comprar |
| **Trabalhar** | `/para-trabalhar/` | Salas comerciais (TIME Office) e lajes (TIME Corporate) — comprar ou alugar |
| **Investir** | `/para-investir/` | Renda (locação) e revenda, com dados, custos e riscos |
| **Vender ou Alugar** | `/venda-ou-alugue/` | Avaliação do próprio imóvel com método declarado |

## Guias do Bairro

O centro editorial de autoridade local — 8 guias no formato-exemplar AEO/GEO,
cada um com fonte datada por entidade:

| Guia | Rota | Cobre |
|---|---|---|
| Escolas | `/guias-do-bairro/escolas/` | Colégios e universidades do entorno |
| Bares e Restaurantes | `/guias-do-bairro/bares-e-restaurantes/` | Gastronomia dentro e perto do bairro |
| Saúde | `/guias-do-bairro/saude/` | Hospitais de referência e clínicas |
| Transporte e Mobilidade | `/guias-do-bairro/transporte-e-mobilidade/` | Linha 6-Laranja, trem e acessos |
| Comércio e Serviços | `/guias-do-bairro/comercio-e-servicos/` | Padaria, mercado, farmácia, WeWork |
| Lazer e Cultura | `/guias-do-bairro/lazer-e-cultura/` | Parque, JP Experience, SESC Pompeia |
| Segurança | `/guias-do-bairro/seguranca/` | Monitoramento, Muralha Paulista |
| Pet-Friendly | `/guias-do-bairro/pet-friendly/` | Parque, pet shops, eventos |

## Stack

| Camada | Tecnologia |
|---|---|
| Framework | Next.js App Router |
| Linguagem | TypeScript |
| Estilização | CSS nativo com tokens semânticos |
| Testes | Vitest + Testing Library |
| Qualidade | ESLint + Impeccable |
| Dados estáticos | `src/data/` — verificação com fonte + data |
| Deploy | Vercel |
| Persistência pretendida | Supabase (integração precisa ser validada) |

## Quickstart

```bash
nvm use
pnpm install
cp .env.local.example .env.local
pnpm dev
```

Package manager: apenas pnpm (ver `AGENTS.md`).

## Scripts

| Comando | Descrição |
|---|---|
| `pnpm dev` | Servidor de desenvolvimento |
| `pnpm test` | Suíte Vitest |
| `pnpm lint` | ESLint |
| `pnpm build` | Build de produção |
| `pnpm exec impeccable detect src/` | Varredura de anti-padrões |

## Estrutura

```
src/
├── app/                 # Páginas Next.js — hubs, vitrines e fichas
├── components/          # UI, conteúdo, SEO, conversão e tema
├── data/                # condominiums.ts, commercial.ts
└── lib/                 # rotas, SEO, tema e leads
docs/
└── canonical/           # Especificação oficial do produto e arquitetura
market-radar/
├── vendas/
├── locacao/
└── historico/
```

## Princípios

1. Fidelidade de dados — nunca inventar torres, preços ou unidades; afirmações factuais devem trazer fonte e data.
2. Conteúdo AEO/GEO com estrutura editorial consistente.
3. Conversão consultiva via formulário e WhatsApp.
4. Acessibilidade e LGPD-by-design.
5. Separação entre estado implementado e arquitetura planejada.

## Documentação canônica

A especificação oficial do produto, arquitetura, modelo de dados, Radar,
operação, status e decisões está em **[docs/canonical/](./docs/canonical/README.md)**.
Consulte-a antes de alterar escopo, banco, integrações ou processos.

## Deploy & Analytics

O deploy é documentado para Vercel. Variáveis de ambiente e status das integrações
devem ser conferidos em [docs/canonical/OPERATIONS.md](./docs/canonical/OPERATIONS.md)
e [docs/canonical/STATUS_AND_ROADMAP.md](./docs/canonical/STATUS_AND_ROADMAP.md).
A presença de variáveis documentadas não comprova integração funcional.

## Licença

Proprietário — todos os direitos reservados. Dados de terceiros mantêm a
atribuição de fonte indicada em cada página.
