import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Privacidade e dados pessoais (LGPD)",
  description:
    "Privacidade da versão de validação do Jardim das Perdizes.",
  path: "/privacidade/",
});

export default function PrivacyPage() {
  return (
    <section className="container-page py-12">
      <nav aria-label="Você está em" className="text-sm text-muted">
        <Link href="/" className="hover:text-ink">Home</Link> / Privacidade
      </nav>
      <h1 className="mt-6 text-3xl font-bold tracking-tight">Privacidade na validação</h1>
      <p className="mt-4 max-w-2xl text-ink-soft">
        Nesta versão de validação, não há formulário, cadastro, atendimento nem analytics.
        O tema escolhido é salvo apenas no seu navegador.
      </p>
    </section>
  );
}
