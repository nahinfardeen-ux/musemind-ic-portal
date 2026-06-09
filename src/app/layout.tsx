import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/lib/store";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { TaskDetailPanel } from "@/components/tasks/TaskDetailPanel";
import { Toast } from "@/components/ui/Toast";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Musemind IC Portal",
  description: "Individual Contributor portal for Musemind design agency",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.className} h-full bg-[#F5F7FA]`}>
        <AppProvider>
          <div className="flex h-full">
            <Sidebar />
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
              <TopBar />
              <main className="flex-1 overflow-y-auto" id="main-content">
                {children}
              </main>
            </div>
            <TaskDetailPanel />
            <Toast />
          </div>
        </AppProvider>
      </body>
    </html>
  );
}
