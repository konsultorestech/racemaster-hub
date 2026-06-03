import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import {
  ClerkProvider,
  Show,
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
              {/* Solo visible si NO hay sesion */}
              <Show when="signed-out">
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
              </Show>

              {/* Solo visible si HAY sesion */}
              <Show when="signed-in">
                <Link
                  href="/dashboard"
                  className="text-sm font-medium hover:underline"
                >
                  Dashboard
                </Link>
                {/* UserButton: avatar con menu de usuario.
                    El redirect post-logout se configura via NEXT_PUBLIC_CLERK_* en .env.local */}
                <UserButton />
              </Show>
            </nav>
          </header>

          <main className="flex-1">{children}</main>
        </body>
      </html>
    </ClerkProvider>
  );
}
