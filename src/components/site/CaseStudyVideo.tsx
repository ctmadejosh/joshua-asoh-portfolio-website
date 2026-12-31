import videos from "@/data/videos.json";
import type { VideoName } from "@/data/work";

const length = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** A narrated case study video with captions and a written transcript. Nothing downloads until play. */
const CaseStudyVideo = ({ name, title, label, className = "" }: { name: VideoName; title: string; label: string; className?: string }) => {
  const { seconds, transcript } = videos[name];
  const src = `/work/videos/${name}`;
  return (
    <figure className={className}>
      <video
        controls
        playsInline
        preload="none"
        poster={`${src}.jpg`}
        width={1920}
        height={1080}
        aria-label={title}
        className="aspect-video h-auto w-full rounded-xl border border-border bg-card"
      >
        <source src={`${src}.mp4`} type="video/mp4" />
        <track default kind="captions" src={`${src}.vtt`} srcLang="en" label="English" />
      </video>
      <figcaption className="mt-3 text-sm text-subtle">
        <span className="font-medium text-foreground">{label}</span> · {length(seconds)} · AI-generated voice
      </figcaption>
      <details className="mt-1 text-sm">
        <summary className="w-fit cursor-pointer py-1 text-primary-ink">Read the transcript</summary>
        <div className="mt-2 space-y-3 text-base text-muted-foreground">
          {transcript.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </details>
    </figure>
  );
};

export default CaseStudyVideo;
