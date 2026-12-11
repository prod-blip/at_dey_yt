import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen } from "lucide-react";
import { featuredResource, resourcePath, resources, siteDescription } from "@/lib/resources";

export default function Home() {
  return (
    <>
      <section className="home-hero">
        <div className="site-width hero-grid">
          <div className="hero-copy">
            <h1>Make the work <em>count.</em></h1>
            <p>{siteDescription}</p>
            <Link className="button button-yellow" href={resourcePath(featuredResource.slug)}>
              Open the 12-week workbook <ArrowRight aria-hidden="true" size={20} />
            </Link>
          </div>
          <div className="hero-art">
            {/* Static export serves this optimized asset as-is. */}
            <img src="/images/workbook-cover.webp" alt="" width={1200} height={900} fetchPriority="high" />
          </div>
        </div>
      </section>
      <section className="site-width library" id="resources" aria-labelledby="library-title">
        <h2 id="library-title">Resource library</h2>
        <ul className="resource-list">
          {resources.map((resource) => (
            <li key={resource.slug}>
              <Link className="resource-card" href={resourcePath(resource.slug)}>
                <span className="resource-icon" aria-hidden="true"><BookOpen size={34} strokeWidth={1.55} /></span>
                <div className="resource-card-copy">
                  <p className="resource-type">{resource.type}</p>
                  <h3>{resource.title}</h3>
                  <p>{resource.description}</p>
                </div>
                <span className="resource-arrow" aria-hidden="true"><ArrowUpRight size={24} /></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
