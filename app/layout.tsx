import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { AlertProvider } from "./components/Alert";
import Layout from "./components/Layout";
import "./styles/vars.css";
import "./styles/globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Мой магазин",
  description: "Тут описание магазина",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable}`}>
      <body>
        <AlertProvider>
          <Layout>{children}</Layout>
        </AlertProvider>
      </body>
    </html>
  );
}
