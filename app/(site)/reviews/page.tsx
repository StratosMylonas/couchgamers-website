import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { ReviewCard } from "@/components/cards/ReviewCard";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { AutoSubmitSelect } from "@/components/ui/AutoSubmitSelect";
import { SearchIcon } from "@/components/icons";
import { JsonLd } from "@/components/seo/JsonLd";
import { getAllReviews, getReviewFacets, getReviews, type ReviewSort } from "@/lib/content";
import { PLATFORM_LABELS } from "@/lib/format";
import { buildMetadata } from "@/lib/seo/metadata";
import { webPageJsonLd } from "@/lib/seo/jsonld";
import { buildHref, pageParam, param, type SearchParams } from "@/lib/params";
import type { Platform } from "@/types/content";

const DESCRIPTION =
  "Game reviews από τους CouchGamers: τίμιες βαθμολογίες, ξεκάθαρα υπέρ και κατά, και τι ακριβώς παίξαμε για να βγάλουμε συμπέρασμα.";

const SORTS: { value: ReviewSort; label: string }[] = [
  { value: "newest", label: "Νεότερα" },
  { value: "oldest", label: "Παλαιότερα" },
  { value: "score-desc", label: "Υψηλότερη βαθμολογία" },
  { value: "score-asc", label: "Χαμηλότερη βαθμολογία" },
];

function readFilters(sp: SearchParams) {
  const sortParam = param(sp, "sort");
  return {
    q: param(sp, "q"),
    platform: param(sp, "platform"),
    genre: param(sp, "genre"),
    sort: (SORTS.some((s) => s.value === sortParam) ? sortParam : "newest") as ReviewSort,
    page: pageParam(sp),
  };
}

export async function generateMetadata({ searchParams }: { searchParams: Promise<SearchParams> }): Promise<Metadata> {
  const f = readFilters(await searchParams);
  const filtered = Boolean(f.q || f.platform || f.genre || f.sort !== "newest");
  return buildMetadata({
    title: f.page > 1 && !filtered ? `Reviews — σελίδα ${f.page}` : "Game Reviews",
    description: DESCRIPTION,
    path: filtered ? "/reviews" : buildHref("/reviews", { page: f.page }),
    noIndex: filtered,
  });
}

export default async function ReviewsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const f = readFilters(await searchParams);
  const filtered = Boolean(f.q || f.platform || f.genre || f.sort !== "newest");
  const [all, facets, result] = await Promise.all([getAllReviews(), getReviewFacets(), getReviews(f)]);
  if (f.page > result.totalPages) notFound();
  const featured = !filtered && f.page === 1 ? (all.find((r) => r.featured) ?? null) : null;
  const items = featured ? result.items.filter((r) => r.id !== featured.id) : result.items;

  return (
    <>
      <PageHeader title="Reviews" kicker="Βαθμολογίες" description={DESCRIPTION} breadcrumbs={[{ name: "Reviews", href: "/reviews" }]}>
        <form action="/reviews" method="get" role="search" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))_auto]">
          <div className="relative sm:col-span-2 lg:col-span-1">
            <label htmlFor="review-search" className="sr-only">
              Αναζήτηση reviews
            </label>
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-fg-subtle" />
            <input id="review-search" name="q" type="search" defaultValue={f.q} placeholder="Τίτλος παιχνιδιού…" className="field pl-11" maxLength={120} />
          </div>
          <div>
            <label htmlFor="review-platform" className="sr-only">
              Πλατφόρμα
            </label>
            <AutoSubmitSelect id="review-platform" name="platform" defaultValue={f.platform ?? ""} className="field">
              <option value="">Όλες οι πλατφόρμες</option>
              {facets.platforms.map((p) => (
                <option key={p} value={p}>
                  {PLATFORM_LABELS[p as Platform] ?? p}
                </option>
              ))}
            </AutoSubmitSelect>
          </div>
          <div>
            <label htmlFor="review-genre" className="sr-only">
              Είδος
            </label>
            <AutoSubmitSelect id="review-genre" name="genre" defaultValue={f.genre ?? ""} className="field">
              <option value="">Όλα τα είδη</option>
              {facets.genres.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </AutoSubmitSelect>
          </div>
          <div>
            <label htmlFor="review-sort" className="sr-only">
              Ταξινόμηση
            </label>
            <AutoSubmitSelect id="review-sort" name="sort" defaultValue={f.sort} className="field">
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </AutoSubmitSelect>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="btn btn-secondary flex-1 lg:flex-none">
              Εφαρμογή
            </button>
            {filtered ? (
              <Link href="/reviews" className="btn btn-ghost">
                Καθαρισμός
              </Link>
            ) : null}
          </div>
        </form>
      </PageHeader>

      <div className="container-site py-10 sm:py-14">
        {featured ? (
          <section aria-label="Προτεινόμενο review" className="mb-14">
            <ReviewCard review={featured} variant="feature" priority headingLevel="h2" />
          </section>
        ) : null}

        {filtered ? (
          <p className="mb-8 text-fg-muted" role="status">
            {result.total} {result.total === 1 ? "review" : "reviews"}
          </p>
        ) : null}

        <h2 className="sr-only">Όλα τα reviews</h2>
        {items.length ? (
          <ul className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
            {items.map((r) => (
              <li key={r.id}>
                <ReviewCard review={r} />
              </li>
            ))}
          </ul>
        ) : !featured ? (
          <EmptyState
            title={filtered ? "Κανένα review με αυτά τα φίλτρα" : "Δεν υπάρχουν ακόμα reviews"}
            description={filtered ? "Δοκίμασε άλλη πλατφόρμα, είδος ή λέξη αναζήτησης." : undefined}
            action={filtered ? { href: "/reviews", label: "Όλα τα reviews" } : undefined}
          />
        ) : null}
        <Pagination page={result.page} totalPages={result.totalPages} hrefFor={(p) => buildHref("/reviews", { ...f, sort: f.sort === "newest" ? undefined : f.sort, page: p })} />
      </div>
      <JsonLd data={webPageJsonLd({ path: "/reviews", name: "Game Reviews", description: DESCRIPTION, type: "CollectionPage" })} />
    </>
  );
}
