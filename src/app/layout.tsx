import type { Metadata, Viewport } from "next";
import PageLayout from "@/components/layout/PageLayout";
import { ThemeProvider } from "@/lib/theme/ThemeProvider";
import { siteUrl } from "@/lib/config";
import "./globals.css";

const THEME_SCRIPT = `(function(){try{var s=localStorage.getItem("jdp-theme");var t=(s==="light"||s==="dark")?s:null;if(!t){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}var r=document.documentElement;r.classList.toggle("dark",t==="dark");r.style.colorScheme=t;}catch(e){}})();`;

export const viewport: Viewport = {
  themeColor: "#14532d",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  metadataBase: new URL(siteUrl().replace(/\/+$/, "")),
  title: {
    default: "Jardim das Perdizes Broker",
    template: "%s | Jardim das Perdizes Broker",
  },
  description:
    "Versão de validação do guia editorial sobre o Jardim das Perdizes, em São Paulo.",
  icons: {
    icon: "/validation-icon.svg",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className="h-full antialiased"
    >
      <head>
        <meta name="theme-color" content="#14532d" />
      </head>
      <body className="min-h-full">
        {/* Anti-FOUC: apply the stored/OS theme before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <ThemeProvider>
          <PageLayout>{children}</PageLayout>
        </ThemeProvider>
      </body>
    </html>
  );
}

