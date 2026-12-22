import Link from "next/link";
import { MerlinMark } from "@/components/merlin-mark";
import { APP_NAME, APP_TAGLINE } from "@/lib/app-config";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-canvas px-4 py-10 pt-safe pb-safe text-fg-primary">
      <div className="mb-6 flex flex-col items-center text-center">
        <Link
          href="/login"
          className="mb-4 rounded-[14px] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          aria-label={APP_NAME}
        >
          <MerlinMark className="size-14" />
        </Link>
        <p className="font-display text-[28px] font-semibold leading-none tracking-[-0.015em]">{APP_NAME}</p>
        <p className="mt-1.5 text-sm text-fg-muted">{APP_TAGLINE}</p>
      </div>
      {children}
      <p className="mt-6 max-w-sm text-center text-[12px] leading-relaxed text-fg-subtle">
        Aplikasi pribadi. Data catatanmu disimpan di akunmu sendiri dan tidak dibagikan ke pengguna lain.
      </p>
    </div>
  );
}
