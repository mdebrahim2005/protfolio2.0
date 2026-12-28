import Image from "next/image";
import { Tilt } from "@/components/motion/tilt";
import { mediaUrl } from "@/lib/media";

// Shows the screenshot, or the project name when there is no screenshot yet.
export function ProjectCover({ project, sizes, preload = false }) {
  const { cover, title } = project;

  return (
    <Tilt className="relative aspect-12/5 overflow-hidden rounded-card border border-border bg-raised">
      {cover ? (
        <Image
          src={mediaUrl(cover.id)}
          alt={cover.alt}
          fill
          sizes={sizes}
          preload={preload}
          className="object-cover object-top transition-transform duration-500 motion-safe:group-hover:scale-103"
        />
      ) : (
        <div aria-hidden="true" className="relative grid size-full place-items-center overflow-hidden">
          <span className="absolute -top-8 -left-6 size-32 rounded-full border border-primary/40 bg-primary/20" />
          <span className="absolute right-8 -bottom-6 size-24 rounded-full border border-danger/40 bg-danger/20" />
          <span className="relative font-display text-heading font-semibold tracking-tight">{title}</span>
        </div>
      )}
    </Tilt>
  );
}
