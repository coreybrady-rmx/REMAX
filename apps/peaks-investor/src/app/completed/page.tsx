import Link from "next/link";
import { CompletedRubyGrid } from "@/components/RubyProjects";
import { PageIntro } from "@/components/SiteChrome";
import { brandName } from "@/lib/brand";
import { completedPublicProjects, publicActual } from "@/lib/db";
import { PROJECTS_PUBLISHED } from "@/lib/flags";
import { formatCents } from "@/lib/format";
import { rubyProjects } from "@/lib/ruby-projects";

export const metadata = { title: "Completed projects" };

export default function CompletedPage() {
  const publishedHomes = PROJECTS_PUBLISHED ? rubyProjects : [];
  const projects = completedPublicProjects();
  const listed = publishedHomes.length > 0 || projects.length > 0;
  return (
    <>
      <PageIntro eyebrow="Portfolio" title="Completed projects">
        <p>
          {listed
            ? `${brandName} completed two spec homes in 2025 and sold them in the first half of 2026. Each project is documented from selection through sale.`
            : `${brandName} completed two spec homes in 2025. A home is listed below once its address, plan, and sale record are confirmed for public display. A sale price or profit appears only with a source note from the closing or the project accounting.`}
        </p>
      </PageIntro>
      <section className="mx-auto max-w-6xl px-5 py-12">
        {publishedHomes.length > 0 ? <CompletedRubyGrid /> : null}
        {projects.length === 0 && publishedHomes.length === 0 ? (
          <div className="border border-dashed border-ink/20 p-10">
            <h2 className="text-3xl">Two spec homes, records not listed yet</h2>
            <p className="mt-3 max-w-2xl leading-7 text-ink/75">
              The two homes completed in 2025 are not listed by address until their MLS details are entered. This page
              will not show a price before that record is confirmed.
            </p>
          </div>
        ) : null}
        {projects.length > 0 ? (
          <div className={`grid gap-4 ${publishedHomes.length > 0 ? "mt-8" : ""}`}>
            {projects.map((project) => {
              const actual = publicActual(project.id);
              return (
                <article key={project.id} className="border border-ink/10 p-5">
                  <h2 className="text-3xl">
                    <Link href={`/projects/${project.slug}`}>{project.name}</Link>
                  </h2>
                  <p className="mt-3 leading-7">{project.summary}</p>
                  {actual ? (
                    <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                      <div>
                        <dt>Sale price</dt>
                        <dd className="font-semibold">{formatCents(actual.sale_cents)}</dd>
                      </div>
                      <div>
                        <dt>Net profit</dt>
                        <dd className="font-semibold">{formatCents(actual.net_profit_cents)}</dd>
                      </div>
                      <div>
                        <dt>Investor return</dt>
                        <dd className="font-semibold">{formatCents(actual.investor_return_cents)}</dd>
                      </div>
                    </dl>
                  ) : (
                    <p className="mt-3 text-sm">Approved actual results have not been entered.</p>
                  )}
                </article>
              );
            })}
          </div>
        ) : null}
      </section>
    </>
  );
}
