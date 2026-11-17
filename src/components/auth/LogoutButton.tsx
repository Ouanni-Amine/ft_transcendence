"use client";

import { useRouter } from "next/navigation";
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
    <button
      onClick={handleClickLogout}
      className="bg-red-500 text-white px-4 py-2 rounded-md font-bold"
    >
      Logout
    </button>
  );
}
