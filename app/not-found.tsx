import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[calc(100dvh-3.5rem)] max-w-6xl flex-col items-center justify-center px-4 text-center">
      <p className="font-pixel text-sm text-consort-fg-subtle">404</p>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight">This note is not in the score.</h1>
      <Link
        href="/"
        className="mt-6 rounded-consort-md px-4 py-2 text-sm shadow-[inset_0_0_0_1px_var(--consort-border)] transition-colors duration-200 hover:bg-consort-bg-subtle"
      >
        Back home
      </Link>
    </main>
  );
}
