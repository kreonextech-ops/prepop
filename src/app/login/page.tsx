"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import { AuthModal } from "@/components/AuthModal";

export default function LoginPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace("/account");
    }
  }, [loading, user, router]);

  return (
    <div className="min-h-screen bg-bg px-5 py-10 flex flex-col">
      <div className="mx-auto w-full max-w-6xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-espresso transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Pop Culture
        </Link>
      </div>
      <div className="flex-1 flex items-center justify-center">
        <AuthModal open={!user} onClose={() => router.push("/")} defaultMode="login" />
      </div>
    </div>
  );
}
