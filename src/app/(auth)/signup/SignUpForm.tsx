"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { FormField, fieldProps } from "@/components/shared/FormField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { signUp } from "@/lib/auth/client";
import { safeRedirectPath } from "@/lib/safe-redirect";

const signUpSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name"),
    email: z.string().trim().email("Enter a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type SignUpValues = z.infer<typeof signUpSchema>;

export function SignUpForm() {
  const router = useRouter();
  const callbackUrl = safeRedirectPath(useSearchParams().get("callbackUrl"));
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpValues>({ resolver: zodResolver(signUpSchema) });

  async function onSubmit({ name, email, password }: SignUpValues) {
    setIsSubmitting(true);
    try {
      const { error } = await signUp.email({ name, email, password, callbackURL: callbackUrl });

      if (error) {
        toast.error(error.message || "Sign up failed");
        setIsSubmitting(false);
        return;
      }

      toast.success("Account created");
      router.push(callbackUrl);
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
      setIsSubmitting(false);
    }
  }

  const textFields = [
    { id: "name", label: "Full name", type: "text", autoComplete: "name" },
    { id: "email", label: "Email", type: "email", autoComplete: "email" },
  ] as const;

  const passwordFields = [
    { id: "password", label: "Password", hint: "At least 8 characters." },
    { id: "confirmPassword", label: "Confirm password", hint: undefined },
  ] as const;

  return (
    <>
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">Create your account</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Check out faster and keep track of your orders.
        </p>
      </div>

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {textFields.map((field) => (
          <FormField
            key={field.id}
            id={field.id}
            label={field.label}
            error={errors[field.id]?.message}
          >
            <Input
              {...fieldProps(field.id, errors[field.id]?.message)}
              {...register(field.id)}
              type={field.type}
              autoComplete={field.autoComplete}
              disabled={isSubmitting}
              className="h-11"
            />
          </FormField>
        ))}
        {passwordFields.map((field) => (
          <FormField
            key={field.id}
            id={field.id}
            label={field.label}
            hint={field.hint}
            error={errors[field.id]?.message}
          >
            <PasswordInput
              {...fieldProps(field.id, errors[field.id]?.message)}
              {...register(field.id)}
              autoComplete="new-password"
              disabled={isSubmitting}
              className="h-11"
            />
          </FormField>
        ))}
        <Button type="submit" className="h-11 w-full rounded-full" disabled={isSubmitting}>
          {isSubmitting ? "Creating account…" : "Create account"}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={`/signin?callbackUrl=${encodeURIComponent(callbackUrl)}`}
          className="font-medium text-primary hover:underline"
        >
          Sign in
        </Link>
      </p>
    </>
  );
}
