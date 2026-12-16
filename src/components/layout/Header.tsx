import Link from "next/link";
import { NAV_MAIN, NAV_SECONDARY } from "@/lib/routes";
import ActiveLink from "./ActiveLink";
import ThemeToggle from "./ThemeToggle";


export default function Header() {
  return (
    <header className="border-b border-line bg-paper">
      <div className="container-page flex items-center justify-between gap-3 py-3">
        <Link href="/" className="text-lg font-semibold tracking-tight text-ink">
          Jardim das Perdizes Broker
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle />
        </div>
      </div>

      <nav aria-label="Navegação principal" className="container-page hidden py-2 lg:block">
        <ul className="flex gap-6 text-sm font-medium text-ink">
          {NAV_MAIN.map((item) => (
            <li key={item.path}>
              <ActiveLink {...item} className="inline-block py-2" />
            </li>
          ))}
        </ul>
      </nav>

      <nav aria-label="Navegação secundária" className="container-page hidden py-2 lg:block">
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
          {NAV_SECONDARY.map((item) => (
            <li key={item.path}>
              <ActiveLink {...item} className="inline-block py-2" />
            </li>
          ))}
        </ul>
      </nav>

      <details className="container-page pb-3 lg:hidden">
        <summary className="min-h-11 cursor-pointer rounded-md border border-line bg-surface px-3 py-3 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
          Menu do site
        </summary>
        <nav aria-label="Menu do site" className="mt-2 rounded-md border border-line bg-surface p-2">
          <ul className="grid grid-cols-2 gap-1 text-sm font-medium text-ink">
            {[...NAV_MAIN, ...NAV_SECONDARY].map((item) => (
              <li key={item.path} className="min-w-0">
                <ActiveLink {...item} closeDisclosure className="flex min-h-11 items-center break-words rounded-md px-2 py-1.5 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand" />
              </li>
            ))}
          </ul>
        </nav>
      </details>
    </header>
  );
}

