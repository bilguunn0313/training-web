import type { Metadata } from "next";
import { IBM_Plex_Sans, Roboto } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import Providers from "@/components/Providers";

// Брэндийн гарын авлагын фонт: гарчиг IBM Plex Sans, үндсэн текст Roboto.
// Монгол Ө, Ү үсэг cyrillic-ext дотор байдаг тул тэр subset заавал хэрэгтэй.
const roboto = Roboto({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  variable: "--font-roboto",
  display: "swap",
});

const plex = IBM_Plex_Sans({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  variable: "--font-plex",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Космо ERP",
  description: "Космо компаны дотоод вэб аппликейшн",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="mn" className={`${roboto.variable} ${plex.variable}`}>
      <body>
        <Providers>
          {children}
          <Toaster
            position="top-center"
            richColors
            closeButton
            toastOptions={{
              duration: 2000,
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
