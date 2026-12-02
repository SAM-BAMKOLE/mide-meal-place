import { SearchX } from "lucide-react";
import { ButtonLink } from "@/components/shared/ButtonLink";
import { EmptyState } from "@/components/shared/EmptyState";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <EmptyState
        icon={SearchX}
        title="Page not found"
        description="This page doesn't exist or has moved."
      >
        <ButtonLink href="/">Go home</ButtonLink>
        <ButtonLink href="/menu" variant="outline">
          See the menu
        </ButtonLink>
      </EmptyState>
    </main>
  );
}
