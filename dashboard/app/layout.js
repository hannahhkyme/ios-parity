import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const sans = Geist({ subsets: ["latin"], variable: "--font-sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata = { title: "Parity Studio", description: "Generated iOS + Android customer apps with component-by-component parity proof", appleWebApp: { title: "Parity Studio", capable: true } };
export const viewport = { themeColor: "#0e0e10" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <head>
        <link rel="manifest" href="/manifest.webmanifest" crossOrigin="use-credentials" />
      </head>
      <body>
        <header className="topnav">
          <div className="topnav-inner">
            <a href="/" className="logo">
              <span className="logo-mark" aria-hidden="true"><i /><i /></span>
              Parity Studio
            </a>
            <span className="tag">Internal</span>
            <span className="topnav-meta">SwiftUI · Jetpack Compose</span>
          </div>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
