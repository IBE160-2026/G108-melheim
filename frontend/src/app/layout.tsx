import type { ReactNode } from "react";
import "@/styles/tokens.css";
import "@/styles/global.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="nb">
      <body>{children}</body>
    </html>
  );
}
