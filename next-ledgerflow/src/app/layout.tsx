import type { Metadata } from "next";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppProviders } from "@/app/providers/AppProviders";
import "./globals.css";

// Same shell as Vite `main.tsx` + `App.tsx`: global providers and toast UIs wrap all routes.
export const metadata: Metadata = {
  title: {
    default: "LedgerFlow",
    template: "%s · LedgerFlow",
  },
  description: "LedgerFlow workspace",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">
        <AppProviders>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            {children}
          </TooltipProvider>
        </AppProviders>
      </body>
    </html>
  );
}
