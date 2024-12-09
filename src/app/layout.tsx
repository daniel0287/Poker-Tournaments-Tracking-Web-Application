"use client";

import { Inter } from "next/font/google";
import 'bootstrap/dist/css/bootstrap.css';
import BootstrapActivation from "@/components/BootstrapActivation";
import Header from "@/components/nav/Header";
import Footer from "@/components/nav/Footer";
import AppState from "@/components/AppState";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AppState>
          <div className="d-flex flex-column min-vh-100">
            <Header />
            <div className="container flex-grow-1">
              <main role="main" className="pb-3">
                {children}
              </main>
            </div>
            <Footer />
          </div>
          <BootstrapActivation />
        </AppState>
      </body>
    </html>
  );
}
