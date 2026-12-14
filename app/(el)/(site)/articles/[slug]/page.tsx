import { ArticleView, articleMetadata } from "@/components/pages/ArticleView";
import { getArticleSlugs } from "@/lib/content";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return (await getArticleSlugs("el")).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  return articleMetadata((await params).slug);
}

export default async function ArticlePage({ params }: Props) {
  return <ArticleView slug={(await params).slug} locale="el" />;
}
