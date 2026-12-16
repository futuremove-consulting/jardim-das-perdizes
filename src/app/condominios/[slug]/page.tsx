import Link from "next/link";
import { notFound } from "next/navigation";

import {
  CONDOMINIUMS,
  getCondominiumBySlug,
} from "@/data/condominiums";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  apartmentComplexSchema,
  breadcrumbSchema,
  crumb,
} from "@/lib/seo/schemas";
import JsonLd from "@/components/seo/JsonLd";
import Badge from "@/components/ui/Badge";
import Icon, { type IconName } from "@/components/ui/Icon";
import SectionTable from "@/components/ui/SectionTable";
import DiscoveryCard from "@/components/discovery/DiscoveryCard";
import SectionHeading from "@/components/sections/SectionHeading";
import StatusTimeline from "@/components/sections/StatusTimeline";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return CONDOMINIUMS.map((c) => ({ slug: c.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const condominium = getCondominiumBySlug(slug);
  if (!condominium) return {};
  return buildPageMetadata({
    title: `${condominium.name} — Condomínio no Jardim das Perdizes`,
    description: condominium.blurb,
    path: `/condominios/${slug}/`,
  });
}

/** Facts verified at the neighborhood level (guia do bairro) — not unit claims. */
const PROXIMITY: Array<{ icon: IconName; label: string }> = [
  { icon: "tree", label: "Parque Jardim das Perdizes (45 mil m²)" },
  { icon: "train", label: "Metrô Estação Perdizes — Linha 4-Amarela" },
  { icon: "hospital", label: "Hospitais Einstein e Sírio-Libanês" },
  { icon: "school", label: "Escolas e universidades da região" },
  { icon: "shopping", label: "Comércio e serviços no entorno" },
];

/** Keyword -> icon mapping for highlight sentences (presentation only). */
const HIGHLIGHT_ICONS: Array<[RegExp, IconName]> = [
  [/piscina|raia|borda infinita/i, "waves"],
  [/academia|fitness|pilates|muscula/i, "dumbbell"],
  [/spa|sauna|massagem|escalda|frigo/i, "sparkles"],
  [/churrasqueira|gourmet/i, "flame"],
  [/jogos|game|playground|ludoteca|teen/i, "gamepad"],
  [/parque|verde|jardim|mata|natureza/i, "tree"],
  [/segur|monitor|24h|vigil/i, "shield"],
  [/metrô|estação|transporte|trem/i, "train"],
  [/hospital|saúde|médico/i, "hospital"],
  [/escola|educa|colégio|universidade/i, "school"],
  [/comércio|mercado|shopping|loja/i, "shopping"],
  [/tênis|squash|beach/i, "users"],
  [/hall|privativo|acesso independente|elevador/i, "key"],
  [/garden|térreo/i, "home"],
];

function highlightIcon(text: string): IconName {
  for (const [pattern, icon] of HIGHLIGHT_ICONS) {
    if (pattern.test(text)) return icon;
  }
  return "check";
}

export default async function CondominiumPage({ params }: PageProps) {
  const { slug } = await params;
  const condominium = getCondominiumBySlug(slug);
  if (!condominium) notFound();

  const isFinished =
    condominium.deliveryStatus === "delivered" ||
    condominium.deliveryStatus === "ready-to-move";
  const deliveryLabel = isFinished ? "Entregue" : "Previsão de entrega";
  const verifiedLabel = condominium.verifiedAt.split("-").reverse().join("/");
  const related = CONDOMINIUMS.filter((c) => c.slug !== condominium.slug).slice(0, 3);

  const chips: Array<{ icon: IconName; label: string; value: string }> = [
    {
      icon: "ruler",
      label: "Área",
      value: condominium.areaMin + "–" + condominium.areaMax + " m²",
    },
    ...(condominium.parking
      ? [{ icon: "car" as IconName, label: "Vagas", value: condominium.parking }]
      : []),
    ...(condominium.units
      ? [{ icon: "building" as IconName, label: "Unidades", value: String(condominium.units) }]
      : condominium.unitsNote
        ? [{ icon: "building" as IconName, label: "Unidades", value: condominium.unitsNote }]
        : []),
    ...(condominium.typologies && condominium.typologies.length > 0
      ? [{
          icon: "layers" as IconName,
          label: "Tipologias",
          value: String(condominium.typologies.length) + " plantas",
        }]
      : []),
    ...(condominium.launch
      ? [{ icon: "calendar" as IconName, label: "Lançamento", value: condominium.launch }]
      : []),
    ...(condominium.monthlyFee
      ? [{ icon: "banknote" as IconName, label: "Condomínio", value: condominium.monthlyFee }]
      : []),
  ];

  return (
    <section className="container-page pb-28 pt-12 sm:pb-16">
      <JsonLd
        schema={apartmentComplexSchema({
          name: condominium.name,
          path: `/condominios/${condominium.slug}/`,
          description: condominium.blurb,
          address: condominium.address,
          numberOfUnits: condominium.units,
          highlights: condominium.highlights,
        })}
      />
      <JsonLd
        schema={breadcrumbSchema([
          crumb("/"),
          crumb("/condominios/"),
          crumb(`/condominios/${condominium.slug}/`),
        ])}
      />

      <nav aria-label="Você está em" className="text-sm text-muted">
        <Link href="/condominios/" className="hover:text-ink">
          Condomínios
        </Link>
        <span className="mx-2" aria-hidden="true">/</span>
        <span aria-current="page" className="text-ink">
          {condominium.name}
        </span>
      </nav>

      {/* Header — reference-style title block with spec chips */}
      <header className="mt-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {condominium.name}
          </h1>
          <Badge status={condominium.deliveryStatus} />
        </div>
        {condominium.address && (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
            <Icon name="map" size="xs" />
            {condominium.address}
          </p>
        )}
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-soft">
          {condominium.blurb}
        </p>

        {chips.length > 0 && (
          <ul className="mt-6 flex flex-wrap gap-2">
            {chips.map((chip) => (
              <li
                key={chip.label}
                className="flex max-w-full items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm"
              >
                <Icon name={chip.icon} size="sm" className="shrink-0 text-brand" />
                <span className="shrink-0 text-muted">{chip.label}:</span>
                <span className="min-w-0 break-words font-semibold text-ink">{chip.value}</span>
              </li>
            ))}
          </ul>
        )}

      </header>

      {/* Lifecycle status — reference pattern */}
      <SectionHeading
        eyebrow="Etapa da obra"
        title="Status do empreendimento"
      />
      <StatusTimeline
        status={condominium.deliveryStatus}
        deliveryLabel={deliveryLabel}
        deliveryDate={condominium.deliveryDate}
      />

      {/* Quadro de áreas — official typologies, table like iApartamentos */}
      {condominium.typologies && condominium.typologies.length > 0 && (
        <section aria-labelledby="tipologias-heading">
          <SectionHeading
            eyebrow="Plantas oficiais"
            title="Quadro de áreas"
            id="tipologias-heading"
            description="Tipologias exatamente como publicadas pela incorporadora — cada linha com a área oficial. "
          />
          <div className="mt-6 max-w-2xl">
            <SectionTable
              caption="Tipologias (plantas oficiais)"
              rows={condominium.typologies.map((t) => {
                const area = t.match(/([\d.,]+)\s*m²/);
                return { label: t, value: area ? area[1] + " m²" : "—" };
              })}
            />
            <p className="mt-3 text-xs text-muted">
              Sem estoque fictício — valores por tipologia informados pelo canal de
              atendimento com fonte e data.
            </p>
          </div>
        </section>
      )}

      {/* Ficha técnica — verified datapoints */}
      <section aria-labelledby="ficha-heading">
        <SectionHeading
          eyebrow="Dados verificados"
          title="Ficha do produto"
          id="ficha-heading"
        />
        <div className="mt-6 max-w-2xl">
          <SectionTable
            caption={"Ficha do " + condominium.name}
            rows={[
              condominium.units
                ? { label: "Unidades", value: String(condominium.units) }
                : condominium.unitsNote
                  ? { label: "Unidades", value: condominium.unitsNote }
                  : null,
              ...(condominium.address
                ? [{ label: "Endereço", value: condominium.address }]
                : []),
              {
                label: "Área",
                value: condominium.areaMin + "–" + condominium.areaMax + " m²",
              },
              ...(condominium.parking
                ? [{ label: "Vagas", value: condominium.parking }]
                : []),
              { label: deliveryLabel, value: condominium.deliveryDate },
              ...(condominium.launch
                ? [{ label: "Lançamento", value: condominium.launch }]
                : []),
              ...(condominium.monthlyFee
                ? [{ label: "Condomínio", value: condominium.monthlyFee }]
                : []),
            ].filter((r) => r !== null)}
          />
        </div>
      </section>

      {/* Torres e blocos */}
      <section aria-labelledby="torres-heading">
        <SectionHeading eyebrow="Empreendimento" title="Torres e blocos" id="torres-heading" />
        {condominium.towers ? (
          <div className="mt-6 max-w-2xl overflow-x-auto rounded-2xl border border-line">
            <table className="w-full text-sm">
              <thead className="border-b border-line bg-paper-secondary text-left text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Torre</th>
                  <th scope="col" className="px-4 py-3 font-medium">Blocos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {condominium.towers.map((t) => (
                  <tr key={t.tower}>
                    <th scope="row" className="px-4 py-3 font-medium text-ink">
                      Torre {t.tower}
                    </th>
                    <td className="px-4 py-3">
                      <ul className="flex flex-wrap gap-1.5">
                        {t.blocks.map((block) => (
                          <li
                            key={block}
                            className="rounded-full bg-brand-soft/50 px-2.5 py-1 text-ink"
                          >
                            {block}
                          </li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-4 max-w-2xl text-sm text-ink-soft">
            {condominium.towersNote}
          </p>
        )}
      </section>

      {/* Diferenciais — icons like the reference amenity grids */}
      {condominium.highlights && condominium.highlights.length > 0 && (
        <section aria-labelledby="diferenciais-heading">
          <SectionHeading
            eyebrow="O empreendimento"
            title="Destaques"
            id="diferenciais-heading"
          />
          <ul className="mx-auto mt-6 grid max-w-3xl gap-3 sm:grid-cols-2">
            {condominium.highlights.map((h) => (
              <li
                key={h}
                className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4"
              >
                <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                  <Icon name={highlightIcon(h)} size="sm" />
                </span>
                <span className="text-sm leading-relaxed text-ink">{h}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Localização — maps + neighborhood facts */}
      {condominium.address && (
        <section aria-labelledby="localizacao-heading">
          <SectionHeading eyebrow="Onde fica" title="Localização" id="localizacao-heading" />
          <p className="mt-4 max-w-2xl text-ink">{condominium.address}</p>
          <div className="mt-6">
            <h3 className="text-base font-semibold text-ink">O que tem por perto — bairro Jardim das Perdizes</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {PROXIMITY.map((item) => (
                <li
                  key={item.label}
                  className="flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-sm text-ink-soft"
                >
                  <Icon name={item.icon} size="sm" className="text-brand" />
                  {item.label}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted">
              Fatos do bairro verificados no{" "}
              <Link href="/guias-do-bairro/" className="underline hover:text-ink">
                Guia do Bairro
              </Link>
              .
            </p>
          </div>
        </section>
      )}

      {/* Nota de reconciliação — transparência sobre status */}
      {condominium.statusNote && (
        <section aria-labelledby="nota-heading">
          <SectionHeading eyebrow="Transparência" title="Nota de reconciliação" id="nota-heading" />
          <p className="mt-4 max-w-2xl rounded-2xl border border-line bg-paper-secondary p-4 text-sm leading-relaxed text-ink-soft">
            {condominium.statusNote}
          </p>
        </section>
      )}

      {/* Outros condomínios — internal cross-navigation (Tecnisa pattern) */}
      <section aria-labelledby="relacionados-heading">
        <SectionHeading
          eyebrow="Continue explorando"
          title="Veja outros condomínios do bairro"
          id="relacionados-heading"
        />
        {related.length > 0 && (
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {related.map((c) => (
              <DiscoveryCard key={c.slug} condominium={c} />
            ))}
          </div>
        )}
      </section>

      <p className="mt-12 border-t border-line pt-6 text-xs leading-relaxed text-muted">
        Fonte: {condominium.source} · Verificado em {verifiedLabel}
      </p>

    </section>
  );
}
