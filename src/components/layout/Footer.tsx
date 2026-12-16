import Link from "next/link";
import { NAV_SECONDARY } from "@/lib/routes";
import { BROKER } from "@/lib/config";


export default function Footer() {
  return (
    <footer className="bg-paper mt-auto">
      <div className="container-page py-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {/* Institutional */}
          <div>
            <p className="font-semibold text-ink">Jardim das Perdizes Broker</p>
            <p className="mt-2 text-sm text-muted">
              Imobiliária especializada no Jardim das Perdizes
              (Perdizes, São Paulo). CRECI: {BROKER.creci}.
            </p>
          </div>

          {/* Institutional links (no dead links: only existing P0 routes) */}
          <div>
            <p className="font-semibold text-ink">Institucional</p>
            <ul className="mt-2 space-y-1 text-sm text-muted">
              {NAV_SECONDARY.map((item) => (
                <li key={item.path}>
                  <Link href={item.path} className="hover:text-brand">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/privacidade/" className="hover:text-brand">
                  Privacidade (LGPD)
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}

