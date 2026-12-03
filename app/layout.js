import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: 'Watchlist',
  description: 'Track the movies and TV shows you want to watch.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>{children}
        <footer>Movie and TV data provided by TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.</footer>
      </body>
    </html>
  );
}
