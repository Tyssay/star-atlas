import { AppearanceSettings } from "@/shared/components/appearance-settings";
import { requirePageUser } from "@/shared/lib/auth";

export const metadata = { title: "系统设置" };

export default async function SettingsPage() {
  await requirePageUser();
  return <AppearanceSettings />;
}
