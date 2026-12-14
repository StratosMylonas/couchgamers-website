import { ReviewView, reviewMetadata } from "@/components/pages/ReviewView";
import { getReviewSlugs } from "@/lib/content";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return (await getReviewSlugs("en")).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  return reviewMetadata((await params).slug);
}

export default async function EnglishReviewPage({ params }: Props) {
  return <ReviewView slug={(await params).slug} locale="en" />;
}
