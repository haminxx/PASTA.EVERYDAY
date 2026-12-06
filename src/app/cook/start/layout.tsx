import { Suspense } from "react";

export default function CookStartLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#14110f] text-white/70">
          Loading carousel…
        </div>
      }
    >
      {children}
    </Suspense>
  );
}