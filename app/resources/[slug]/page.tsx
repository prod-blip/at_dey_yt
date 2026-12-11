import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Download } from "lucide-react";
import { notFound } from "next/navigation";
import { Workbook } from "@/components/workbook/workbook";
import { resources, type Resource } from "@/lib/resources";

type Props = { params: Promise<{ slug: string }> };

const interactiveResources: Partial<Record<string, React.ComponentType<{ title: string }>>> = {
  "12-week-workbook": Workbook,
};

async function getResource(params: Props["params"]): Promise<Resource> {
  const { slug } = await params;
  const resource = resources.find((entry) => entry.slug === slug);
  if (!resource) notFound();
  return resource;
}

export function generateStaticParams() {
  return resources.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { title, description } = await getResource(params);
  return { title, description, openGraph: { title, description, type: "website" } };
}

export default async function ResourcePage({ params }: Props) {
  const resource = await getResource(params);
  const Content = interactiveResources[resource.slug];

  return (
    <>
      <section className="resource-hero">
        <div className="site-width">
          <Link className="back-link" href="/#resources"><ArrowLeft size={16} aria-hidden="true" /> All resources</Link>
          <h1>{resource.title}</h1>
          <p>{resource.description}</p>
          {(resource.youtubeUrl || Boolean(resource.downloads?.length)) && (
            <ul className="resource-links">
              {resource.youtubeUrl && (
                <li><a href={resource.youtubeUrl}>Watch the video <ArrowUpRight size={17} aria-hidden="true" /></a></li>
              )}
              {resource.downloads?.map((download) => (
                <li key={download.href}><a href={download.href} download><Download size={17} aria-hidden="true" /> {download.label}</a></li>
              ))}
            </ul>
          )}
        </div>
      </section>
      {Content && <Content title={resource.title} />}
    </>
  );
}
