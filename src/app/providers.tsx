import { QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@/lib/auth/auth-context";
import { queryClient } from "@/lib/query/client";
import { ThemeProvider } from "@/components/ui/theme-provider";
import { Toaster } from "@/components/ui/toast";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider storageKey="swgvi-theme" defaultTheme="system">
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <Toaster>{children}</Toaster>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
