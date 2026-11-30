"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Brand from "@/components/Brand";
import { createClient } from "@/lib/supabase";

export default function AppBar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    async function checkRole() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from("profiles").select("role").eq("id", user.id).single();
      setIsAdmin(data?.role === "admin");
    }
    checkRole().catch(() => {});
  }, []);

  async function signOut() {
    await createClient().auth.signOut().catch(() => {});
    router.push("/login");
  }

  const items = [
    ["Documents", "/dashboard"],
    ["Plans", "/dashboard/plans"],
    ["Account", "/dashboard/account"],
    ...(isAdmin ? [["Admin", "/admin"]] : []),
  ];

  return (
    <header className="app-bar">
      <div>
        <Brand href="/dashboard" />
        <nav className="app-nav" aria-label="Main">
          {items.map(([label, href]) => (
            <Link key={href} href={href} aria-current={pathname === href ? "page" : href === "/dashboard" && pathname.startsWith("/dashboard/report/") ? "true" : undefined}>{label}</Link>
          ))}
        </nav>
        <button type="button" className="plain" onClick={signOut}>Sign out</button>
      </div>
    </header>
  );
}
