import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Clock } from "lucide-react";
import Seo, { absoluteUrl } from "@/components/site/Seo";
import { Container } from "@/components/site/Cards";
import { getPost, postMinutes } from "@/data/posts";
import { formatNoteDate } from "@/data/notes";
import { SITE_NAME, SITE_URL } from "@/data/site";
import NotFound from "./NotFound";

/** A post at /notes/<slug>: one readable column, no sidebar, phone-first. */
const PostPage = () => {
  const { slug } = useParams();
  const post = getPost(slug);
  if (!post) return <NotFound />;

  const path = `/notes/${post.slug}`;
  const minutes = postMinutes(post);
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.summary,
    datePublished: post.published,
    url: absoluteUrl(path),
    mainEntityOfPage: absoluteUrl(path),
    author: { "@type": "Person", name: SITE_NAME, url: `${SITE_URL}/` },
    keywords: post.tags.join(", "),
    timeRequired: `PT${minutes}M`,
  };

  return (
    <Container>
      <Seo
        title={post.title}
        description={post.summary}
        ogType="article"
        jsonLd={[articleJsonLd]}
        breadcrumbs={[
          ["Notes", "/notes"],
          [post.title, path],
        ]}
      />
      <nav aria-label="Breadcrumb" className="pt-10 md:pt-14">
        <Link to="/notes" className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft aria-hidden="true" className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
          Notes
        </Link>
      </nav>

      <article className="mx-auto max-w-3xl">
        <header className="border-b border-border pb-10 pt-8">
          <p className="eyebrow mb-4 flex flex-wrap items-center gap-x-2">
            {post.context}
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock aria-hidden="true" className="h-3 w-3" />
              {minutes} min read
            </span>
          </p>
          <h1 className="text-4xl font-bold leading-[1.06] tracking-tight sm:text-5xl">{post.title}</h1>
          <p className="mt-6 text-xl leading-relaxed text-muted-foreground">{post.summary}</p>
          <p className="mt-6 text-sm text-subtle">
            By {SITE_NAME} · <time dateTime={post.published}>{formatNoteDate(post.published)}</time>
          </p>
        </header>

        <div className="mt-12 space-y-12">
          {post.sections.map((section) => (
            <section key={section.title} data-reveal>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{section.title}</h2>
              <div className="mt-4 space-y-4 text-lg leading-relaxed text-muted-foreground">
                {section.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              {section.bullets && (
                <ul className="mt-4 space-y-3">
                  {section.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="relative pl-6 text-lg leading-relaxed text-muted-foreground before:absolute before:left-0 before:text-subtle before:content-['—']"
                    >
                      {bullet}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <footer className="mt-14 border-t border-border pt-8">
          <h2 className="eyebrow mb-3">Tagged</h2>
          <ul className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <li key={tag} className="chip">
                {tag}
              </li>
            ))}
          </ul>
          <p className="mt-8 text-muted-foreground">
            More in{" "}
            <Link to="/notes" className="text-link">
              Notes
            </Link>
            , or see the project on the{" "}
            <Link to="/projects" className="text-link">
              Projects
            </Link>{" "}
            page.
          </p>
        </footer>
      </article>
    </Container>
  );
};

export default PostPage;
