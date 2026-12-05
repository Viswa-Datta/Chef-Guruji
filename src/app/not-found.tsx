import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/logo";

export default function NotFound() {
  return (
    <div className="flex-1 grid place-items-center px-6 py-20">
      <div className="max-w-md text-center">
        <Logo />
        <h1 className="mt-10 text-3xl font-semibold tracking-[-0.02em]">That page isn’t here.</h1>
        <p className="mt-2 text-muted">The link may be old, or the recipe may have been deleted.</p>
        <ButtonLink href="/cook" className="mt-8">
          Go to the kitchen
        </ButtonLink>
      </div>
    </div>
  );
}
