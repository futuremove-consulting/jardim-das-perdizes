import type { DeliveryStatus } from "@/data/condominiums";

interface StatusTimelineProps {
  status: DeliveryStatus;
  deliveryLabel: string;
  deliveryDate: string;
}

/**
 * Lifecycle stepper matching the reference sites (iApartamentos / apto.vc):
 * Breve lançamento → Lançamento → Em construção → Pronto para morar.
 * Stages wrap in two columns on mobile, with a full row on desktop.
 */
const STEPS: Array<{ id: DeliveryStatus | "launched"; label: string }> = [
  { id: "coming-soon", label: "Breve lançamento" },
  { id: "launched", label: "Lançamento" },
  { id: "under-construction", label: "Em construção" },
  { id: "ready-to-move", label: "Pronto para morar" },
];

const STATUS_INDEX: Record<DeliveryStatus, number> = {
  "coming-soon": 0,
  "under-construction": 2,
  "ready-to-move": 3,
  delivered: 3,
};

export default function StatusTimeline({
  status,
  deliveryLabel,
  deliveryDate,
}: StatusTimelineProps) {
  const current = STATUS_INDEX[status];

  return (
    <ol className="mt-8 grid grid-cols-2 gap-x-4 gap-y-5 pb-2 sm:grid-cols-4">
      {STEPS.map((step, i) => {
        const state = i < current ? "done" : i === current ? "current" : "todo";
        const nodeClass =
          state === "todo"
            ? "bg-surface ring-1 ring-line"
            : "bg-brand" +
              (state === "current" ? " ring-4 ring-brand/20" : "");
        const lineClass = i < current ? "bg-brand" : i === current ? "bg-brand/40" : "bg-line";
        const labelClass =
          state === "current"
            ? "font-semibold text-ink"
            : state === "done"
              ? "text-ink"
              : "text-muted";

        return (
          <li key={step.id} className="min-w-0" aria-current={state === "current" ? "step" : undefined}>
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={
                  "h-4 w-4 shrink-0 rounded-full " +
                  nodeClass
                }
              />
              {i < STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={"hidden h-0.5 flex-1 rounded-full sm:block " + lineClass}
                />
              )}
            </div>
            <p className={"mt-2 pr-4 text-sm " + labelClass}>{step.label}</p>
            {state === "current" && (
              <p className="mt-0.5 pr-4 text-xs text-muted">
                {deliveryLabel}: {deliveryDate}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
