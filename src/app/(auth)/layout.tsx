import Link from "next/link";
import { CompassMark } from "@/components/app-shell";
import { APP_NAME, APP_TAGLINE } from "@/lib/app-config";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-canvas px-4 py-10 pt-safe pb-safe text-fg-primary">
      <div className="mb-6 flex flex-col items-center text-center">
        <Link
          href="/login"
          className="mb-4 grid size-14 -rotate-3 place-items-center rounded-2xl border-[1.5px] border-bold bg-accent text-accent-on shadow-pop outline-none transition-transform duration-150 hover:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none"
          aria-label={APP_NAME}
        >
          <CompassMark className="size-7" />
        </Link>
        <p className="font-display text-[22px] font-extrabold uppercase leading-none tracking-[-0.03em]">
          {APP_NAME}
          <span className="text-accent-link">_</span>
        </p>
        <p className="mt-1.5 text-sm text-fg-muted">{APP_TAGLINE}</p>
      </div>
      {children}
      <p className="mt-6 max-w-sm text-center text-[12px] leading-relaxed text-fg-subtle">
        Aplikasi pribadi. Data catatanmu disimpan di akunmu sendiri dan tidak dibagikan ke pengguna lain.
      </p>
    </div>
  );
}
