import Link from "next/link";
import { CompassMark } from "@/components/app-shell";
import { APP_NAME, APP_TAGLINE } from "@/lib/app-config";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-canvas px-4 py-10 pt-safe pb-safe text-fg-primary">
      <div className="mb-6 flex flex-col items-center text-center">
        <Link
          href="/login"
          className="mb-3 grid size-12 place-items-center rounded-xl bg-accent text-accent-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          aria-label={APP_NAME}
        >
          <CompassMark className="size-6" />
        </Link>
        <p className="text-[19px] font-semibold tracking-[-0.02em]">{APP_NAME}</p>
        <p className="mt-0.5 text-sm text-fg-muted">{APP_TAGLINE}</p>
      </div>
      {children}
      <p className="mt-6 max-w-sm text-center text-[12px] leading-relaxed text-fg-subtle">
        Aplikasi pribadi. Data catatanmu disimpan di akunmu sendiri dan tidak dibagikan ke pengguna lain.
      </p>
    </div>
  );
}
