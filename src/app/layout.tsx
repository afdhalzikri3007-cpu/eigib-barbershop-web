import type { Metadata, Viewport } from "next";
import {
  Anton,
  Azeret_Mono,
  Bebas_Neue,
  Geist_Mono,
  Host_Grotesk,
  Instrument_Serif,
  Inter_Tight,
  JetBrains_Mono,
  Shantell_Sans,
  Share_Tech_Mono,
  Source_Serif_4,
} from "next/font/google";
import {
  BottomProgressiveBlur,
  ScrollProgressLine,
} from "@/components/motion/MotionPrimitives";
import { Navbar } from "@/components/layout/Navbar";
import { Preloader } from "@/components/layout/Preloader";
import { Providers } from "@/components/layout/Providers";
import { PublicFooters } from "@/components/layout/PublicFooters";
import "./globals.css";

const hostGrotesk = Host_Grotesk({
  variable: "--font-host-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const azeretMono = Azeret_Mono({
  variable: "--font-azeret-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  style: ["italic"],
  weight: ["500", "600", "700"],
});

const shareTechMono = Share_Tech_Mono({
  variable: "--font-share-tech-mono",
  subsets: ["latin"],
  weight: "400",
});

const bebasNeue = Bebas_Neue({
  variable: "--font-bebas-neue",
  subsets: ["latin"],
  weight: "400",
});

const shantellSans = Shantell_Sans({
  variable: "--font-shantell-sans",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const anton = Anton({
  variable: "--font-anton",
  subsets: ["latin"],
  weight: "400",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: "400",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "Eigib Barbershop — Booking Jadwal & Katalog Hair Care",
    template: "%s | Eigib Barbershop",
  },
  description:
    "Reservasi kursi pangkas rambut online tanpa antre dan katalog produk hair care resmi Eigib Barbershop, Belimbing, Padang.",
  icons: {
    icon: [
      { url: "/images/logo.jpg?v=2", type: "image/jpeg" },
      { url: "/favicon.ico?v=2", type: "image/x-icon" },
    ],
    shortcut: "/favicon.ico?v=2",
    apple: "/images/logo.jpg?v=2",
  },
  openGraph: {
    title: "Eigib Barbershop — Precision Grooming & Booking Online",
    description:
      "Pesan jadwal cukur, cat rambut, smoothing, atau perming tanpa antre di Eigib Barbershop Belimbing, Padang.",
    images: ["/images/logo.jpg"],
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#09080a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${hostGrotesk.variable} ${interTight.variable} ${azeretMono.variable} ${geistMono.variable} ${sourceSerif.variable} ${shareTechMono.variable} ${bebasNeue.variable} ${shantellSans.variable} ${anton.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable} dark h-full`}
    >
      <body className="min-h-dvh flex flex-col bg-[#09080a] text-[#ffffe3] cinema-grain">
        <Providers>
          <Preloader />
          <ScrollProgressLine />
          <Navbar />
          <main className="flex-1">{children}</main>
          <PublicFooters />
          <BottomProgressiveBlur />
        </Providers>
      </body>
    </html>
  );
}
