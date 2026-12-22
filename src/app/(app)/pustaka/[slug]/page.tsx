import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { LibraryItem } from "@/lib/db-types";
import { CATEGORY_LABEL, TYPE_LABEL } from "@/lib/app-config";
import {
  difficultyClass,
  difficultyLabel,
  hostOfUrl,
  readFormulaMeta,
  readProblemMeta,
  readString,
  readStringArray,
  toneClassForCategory,
} from "@/lib/library";
import { cn, formatDateID } from "@/lib/utils";
import { InlineMath, Markdown } from "@/components/markdown";
import { OfflineToggle } from "@/components/pustaka/offline-toggle";
import { ProblemPractice } from "@/components/pustaka/problem-practice";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

const getItem = cache(async (slug: string) => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("library_items")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .is("deleted_at", null)
    .maybeSingle();
  return (data as LibraryItem | null) ?? null;
});

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const item = await getItem(slug);
  if (!item) return { title: "Pustaka" };
  return { title: item.title, description: item.summary || undefined };
}

function SymbolText({ value }: { value: string }) {
  if (/[\\^_{}]/.test(value)) {
    return (
      <span className="inline-block align-middle [&_.prose]:my-0 [&_.prose]:text-[13px] [&_.katex-display]:my-0">
        <InlineMath>{`$${value}$`}</InlineMath>
      </span>
    );
  }
  return <code className="rounded-sm bg-surface-raised px-1.5 py-0.5 font-mono text-[13px] font-medium text-fg-primary">{value}</code>;
}

function FormulaView({ item }: { item: LibraryItem }) {
  const meta = readFormulaMeta(item.metadata);
  const latex = meta.latex?.trim() ?? "";
  const vars = meta.variables ?? [];
  const desc = meta.description?.trim() ?? "";
  const example = meta.example?.trim() ?? "";

  return (
    <div className="space-y-5">
      {latex && (
        <div className="overflow-hidden border border-hairline bg-surface shadow-card-sm rounded-xl">
          <div className="border-b border-hairline bg-surface-raised/60 px-4 py-2 text-[12px] font-semibold uppercase tracking-wider text-fg-muted">
            Rumus
          </div>
          <div className="px-3 py-5 text-[17px] sm:px-6">
            <Markdown content={`$$\n${latex}\n$$`} />
          </div>
        </div>
      )}

      {desc && <p className="text-[15px] leading-relaxed text-fg-primary">{desc}</p>}

      {vars.length > 0 && (
        <div>
          <h2 className="mb-2 text-[15px] font-semibold tracking-[-0.01em]">Keterangan variabel</h2>
          <div className="overflow-x-auto border border-hairline bg-surface shadow-card-sm rounded-xl">
            <table className="w-full min-w-[460px] text-left text-sm">
              <thead>
                <tr className="border-b border-hairline bg-surface-raised/60 text-[12px] uppercase tracking-wider text-fg-muted">
                  <th scope="col" className="px-3.5 py-2 font-semibold">Simbol</th>
                  <th scope="col" className="px-3.5 py-2 font-semibold">Arti</th>
                  <th scope="col" className="px-3.5 py-2 font-semibold">Satuan</th>
                </tr>
              </thead>
              <tbody>
                {vars.map((v, i) => (
                  <tr key={`${v.symbol}-${i}`} className="border-b border-hairline align-top last:border-0">
                    <td className="whitespace-nowrap px-3.5 py-2.5">
                      <SymbolText value={v.symbol} />
                    </td>
                    <td className="px-3.5 py-2.5 text-fg-primary">{v.meaning}</td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-fg-muted">{v.unit || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {example && (
        <div>
          <h2 className="mb-2 text-[15px] font-semibold tracking-[-0.01em]">Contoh penggunaan</h2>
          <div className="border border-hairline bg-surface shadow-card-sm rounded-xl px-4 py-3.5">
            <Markdown content={example} />
          </div>
        </div>
      )}

      {item.content.trim() && (
        <div>
          <h2 className="mb-2 text-[15px] font-semibold tracking-[-0.01em]">Catatan</h2>
          <Markdown content={item.content} />
        </div>
      )}
    </div>
  );
}

export default async function PustakaDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = await getItem(slug);
  if (!item) notFound();

  const tone = toneClassForCategory(item.category);
  const isCampus = item.type === "program" || item.type === "admission";
  const pm = item.type === "problem" ? readProblemMeta(item.metadata) : null;
  const authors = item.type === "thesis_ref" ? readStringArray(item.metadata, "authors") : [];
  const year = item.type === "thesis_ref" ? readString(item.metadata, "year") : null;
  const venue = item.type === "thesis_ref" ? readString(item.metadata, "venue") : null;
  const sourceHost = hostOfUrl(item.source_url);

  return (
    <article className="mx-auto flex w-full max-w-3xl flex-1 flex-col pb-4">
      <div className="mb-3">
        <Link
          href="/pustaka"
          className="-ml-2 inline-flex h-10 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-fg-muted outline-none transition-colors duration-120 hover:bg-surface-raised hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none"
        >
          <ArrowLeft className="size-[18px]" aria-hidden />
          Pustaka
        </Link>
      </div>

      <header>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[12px]">
          <span className={cn("rounded-md px-2.5 py-0.5 font-medium", tone)}>{TYPE_LABEL[item.type] ?? "Pustaka"}</span>
          {item.category && (
            <span className="font-medium text-fg-muted">{CATEGORY_LABEL[item.category] ?? item.category}</span>
          )}
          {pm && item.type === "problem" && pm.difficulty && (
            <span className={cn("rounded-md px-2 py-0.5 font-medium", difficultyClass(pm.difficulty))}>
              {difficultyLabel(pm.difficulty)}
            </span>
          )}
          {pm && item.type === "problem" && pm.topic && <span className="text-fg-muted">{pm.topic}</span>}
          {item.type === "thesis_ref" && (venue || year) && (
            <span className="text-fg-muted">
              {venue}
              {venue && year ? " · " : ""}
              {year}
            </span>
          )}
        </div>

        <h1 className="mt-2.5 font-display text-[26px] font-semibold leading-[1.05] tracking-[-0.03em] text-fg-primary md:text-[32px]">
          {item.title}
        </h1>
        {item.summary && <p className="mt-2 text-[15px] leading-relaxed text-fg-muted md:text-base">{item.summary}</p>}

        {item.type === "thesis_ref" && authors.length > 0 && (
          <p className="mt-2 text-sm text-fg-primary">{authors.join(", ")}</p>
        )}

        {item.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {item.tags.map((t) => (
              <span key={t} className="rounded-md bg-surface-raised px-2.5 py-0.5 text-[12px] font-medium text-fg-muted">
                #{t}
              </span>
            ))}
          </div>
        )}
      </header>

      {isCampus && (
        <div className="mt-4 flex items-start gap-2.5 border border-hairline bg-surface shadow-card-sm rounded-xl px-3.5 py-3 text-[13px] leading-relaxed text-fg-muted">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-ok-fg" aria-hidden />
          <p>
            Diverifikasi{item.verified_at ? ` ${formatDateID(item.verified_at)}` : ""}
            {sourceHost ? (
              <>
                {" "}
                dari <span className="font-medium text-fg-primary">{sourceHost}</span>
              </>
            ) : null}
            . Informasi kampus dapat berubah; selalu periksa ulang di situs resmi sebelum mengambil keputusan.
          </p>
        </div>
      )}

      <div className="mt-6">
        {item.type === "formula" ? (
          <FormulaView item={item} />
        ) : item.type === "problem" && pm && pm.question && pm.options && pm.options.length > 0 ? (
          <div className="space-y-5">
            <ProblemPractice
              question={pm.question}
              options={pm.options}
              answer={typeof pm.answer === "number" ? pm.answer : -1}
              explanation={pm.explanation ?? ""}
            />
            {item.content.trim() && <Markdown content={item.content} />}
          </div>
        ) : (
          <Markdown content={item.content} />
        )}
      </div>

      <footer className="mt-8 flex flex-col gap-3 border-t border-hairline pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {item.type === "material" && (
            <OfflineToggle
              material={{
                slug: item.slug,
                title: item.title,
                category: item.category,
                summary: item.summary,
                content: item.content,
                tags: item.tags,
                source_url: item.source_url,
              }}
            />
          )}
          {item.source_url && (
            <Button asChild variant={item.type === "material" ? "ghost" : "outline"} size={item.type === "material" ? "sm" : "default"}>
              <a href={item.source_url} target="_blank" rel="noopener noreferrer">
                <ExternalLink aria-hidden />
                {isCampus ? "Buka situs resmi" : item.type === "thesis_ref" ? "Buka sumber (open access)" : "Sumber"}
              </a>
            </Button>
          )}
        </div>
        <p className="text-[12px] text-fg-subtle">
          Diperbarui {formatDateID(item.updated_at)}
          {item.verified_at ? ` · Diverifikasi ${formatDateID(item.verified_at)}` : ""}
        </p>
      </footer>
    </article>
  );
}
