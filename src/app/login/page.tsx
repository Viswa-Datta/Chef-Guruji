import type { Metadata } from "next";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="flex-1 grid lg:grid-cols-[1fr_minmax(0,34rem)]">
      <div className="hidden lg:flex flex-col justify-between bg-accent-hover text-white p-12">
        <Logo inverted />
        <blockquote className="max-w-md">
          <p className="font-serif text-[1.65rem] leading-snug italic">
            “Half a cabbage, two eggs and leftover rice is not ‘nothing in the fridge’. It is fried rice waiting to happen.”
          </p>
          <p className="mt-4 text-white/70">Chef Guruji</p>
        </blockquote>
        <p className="text-sm text-white/60">Free to use. Your recipes and pantry stay private to your account.</p>
      </div>
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-sm mx-auto">
          <Logo className="lg:hidden mb-10" />
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
