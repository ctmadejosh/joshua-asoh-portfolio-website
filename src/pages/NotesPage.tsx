import { Link } from "react-router-dom";
import { ArrowRight, Rss } from "lucide-react";
import Seo from "@/components/site/Seo";
import { Container, PageIntro } from "@/components/site/Cards";
import { formatNoteDate, notes, RSS_PATH } from "@/data/notes";

// Once posts join the case studies, add All / Case studies / Posts filter tabs here.
const NotesPage = () => (
  <Container>
    <Seo
      title="Notes"
      description="Everything Joshua Asoh has written on this site, newest first: case studies on platform engineering, GenAI, and lab software, with an RSS feed."
      breadcrumbs={[["Notes", "/notes"]]}
    />
    <PageIntro eyebrow="Notes" title="Writing, newest first">
      Case studies and write-ups in one list. Follow along with the{" "}
      <a href={RSS_PATH} className="text-link">
        RSS feed
      </a>
      .
    </PageIntro>

    <ol className="divide-y divide-border border-y border-border">
      {notes.map((note, i) => (
        <li key={note.path} data-reveal data-reveal-delay={i * 50}>
          <Link to={note.path} className="group grid gap-2 py-7 md:grid-cols-[11rem_minmax(0,1fr)] md:gap-8">
            <p className="text-sm text-subtle">
              <time dateTime={note.published}>{formatNoteDate(note.published)}</time>
              <span className="block">
                {note.kind} · {note.minutes} min
              </span>
            </p>
            <div className="max-w-3xl">
              <p className="eyebrow mb-2">{note.context}</p>
              <h2 className="text-xl font-semibold tracking-tight transition-colors group-hover:text-primary-ink">
                {note.title}
              </h2>
              <p className="mt-2 text-muted-foreground">{note.summary}</p>
              <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary-ink">
                Read it
                <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ol>

    <p className="mt-8 flex items-center gap-2 text-sm text-subtle">
      <Rss aria-hidden="true" className="h-4 w-4" />
      <span>
        Subscribe in any feed reader: <a href={RSS_PATH} className="text-link">juasoh.com/rss.xml</a>
      </span>
    </p>
  </Container>
);

export default NotesPage;
