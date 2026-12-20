import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { BalamServiceCategory } from "@/components/balam/balam-home";
import { categories } from "@/components/balam/services";

type Props = { params: Promise<{ categoria: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return categories.map((category) => ({ categoria: category.id }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { categoria } = await params;
  const category = categories.find((item) => item.id === categoria);
  if (!category) notFound();
  return pageMetadata(`${category.name} en Ambato`, `${category.intro} Conoce los servicios de BALAM en Ficoa, Ambato.`, `/servicios/${category.id}`);
}
export default async function CategoryPage({ params }: Props) {
  const { categoria } = await params;
  if (!categories.some((category) => category.id === categoria)) notFound();
  return <BalamServiceCategory categoryId={categoria} />;
}
