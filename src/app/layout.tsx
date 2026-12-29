import type { Metadata, Viewport } from "next";
import "./globals.css";


export const metadata: Metadata = {
  title: "OsaDrop · Envoie un fichier, directement",
  description: "Envoie tes fichiers d'un appareil à l'autre avec un simple code. Sans compte, rien n'est gardé en ligne. Par OsaLabs.",
};
export const viewport: Viewport = { themeColor: "#0a0a0f" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
