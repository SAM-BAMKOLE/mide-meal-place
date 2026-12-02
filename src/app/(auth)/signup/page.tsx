import type { Metadata } from "next";
import { Suspense } from "react";
import { SignUpForm } from "./SignUpForm";

export const metadata: Metadata = { title: "Create account" };

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="h-[32rem] animate-pulse rounded-2xl bg-muted" />}>
      <SignUpForm />
    </Suspense>
  );
}
