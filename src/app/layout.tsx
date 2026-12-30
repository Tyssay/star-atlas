import type { Metadata } from "next";
import "@/app/globals.css";
import { AppearanceProvider } from "@/shared/components/appearance-provider";
import { ConfirmProvider } from "@/shared/components/confirm-dialog";
import { ToastProvider } from "@/shared/components/toast";
import { APPEARANCE_BOOTSTRAP_SCRIPT } from "@/shared/lib/appearance";
import { SIDEBAR_BOOTSTRAP_SCRIPT } from "@/shared/lib/sidebar";

export const metadata: Metadata = {
  title: {
    default: "星谱 StarAtlas",
    template: "%s · 星谱 StarAtlas"
  },
  description: "供应商主数据与五星评级系统"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: APPEARANCE_BOOTSTRAP_SCRIPT
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: SIDEBAR_BOOTSTRAP_SCRIPT
          }}
        />
      </head>
      <body>
        <AppearanceProvider>
          <ToastProvider>
            <ConfirmProvider>{children}</ConfirmProvider>
          </ToastProvider>
        </AppearanceProvider>
      </body>
    </html>
  );
}
