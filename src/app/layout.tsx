import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import {
  ClerkProvider,
  SignedIn,
  SignedOut,
  SignInButton,
  SignUpButton,
  UserButton,
} from "@clerk/nextjs";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RaceMaster Hub",
  description: "Race management platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // ClerkProvider envuelve TODA la app para que cualquier componente
    // pueda usar hooks de auth (useUser, useAuth, etc.)
    <ClerkProvider>
      <html
        lang="en"
        className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      >
        <body className="min-h-full flex flex-col">
          {/* Header global con botones de auth */}
          <header className="flex items-center justify-between px-6 py-4 border-b">
            <Link href="/" className="font-semibold text-lg">
              RaceMaster Hub
            </Link>

            <nav className="flex items-center gap-3">
              {/* SignedOut: solo visible si NO hay sesion */}
              <SignedOut>
                <SignInButton mode="modal">
                  <button
                    type="button"
                    className="text-sm font-medium hover:underline"
                  >
                    Sign in
                  </button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button
                    type="button"
                    className="text-sm font-medium px-4 py-2 bg-foreground text-background rounded-md"
                  >
                    Sign up
                  </button>
                </SignUpButton>
              </SignedOut>

              {/* SignedIn: solo visible si HAY sesion */}
              <SignedIn>
                <Link
                  href="/dashboard"
                  className="text-sm font-medium hover:underline"
                >
                  Dashboard
                </Link>
                {/* UserButton: avatar con menu de usuario */}
                <UserButton afterSignOutUrl="/" />
              </SignedIn>
            </nav>
          </header>

          <main className="flex-1">{children}</main>
        </body>
      </html>
    </ClerkProvider>
  );
}
