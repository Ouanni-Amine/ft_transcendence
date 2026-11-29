"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { handleLogout } from "@/server/actions/auth.actions";

export default function LogoutButton() {
  const router = useRouter();

  const handleClickLogout = async () => {
    const res = await handleLogout();
    if (res.success) {
      router.push("/login");
      router.refresh();
    } else {
      console.error(res.message);
    }
  };

  return (
    <Button variant="ghost" size="sm" onClick={handleClickLogout}>
      <LogOut className="size-3.5 mr-2" />
      Logout
    </Button>
  );
}
