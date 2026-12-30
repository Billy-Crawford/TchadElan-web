import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: "Administration",
  description: "Back-office d'administration et de modération éditoriale TchadElan.",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminShell />;
}
