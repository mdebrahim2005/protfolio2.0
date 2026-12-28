import Image from "next/image";
import { Tilt } from "@/components/motion/tilt";
import { cn } from "@/lib/cn";
import { mediaUrl } from "@/lib/media";

const colors = ["bg-brick text-cream", "bg-sand text-ink", "bg-copper text-ink"];

// The screenshot in a colored frame, or the project name when there is no screenshot yet.
// `index` is the place in the list: it picks the color, so neighbours never look the same.
export function ProjectCover({ project, index, sizes, preload = false, className }) {
  const { cover, title } = project;

  return (
    <div className={cn("grid overflow-hidden", colors[index % colors.length], className)}>
      {cover ? (
        <Tilt className="relative mx-5 mt-5 overflow-hidden rounded-t-control md:mx-9 md:mt-9">
          <Image
            src={mediaUrl(cover.id)}
            alt={cover.alt}
            fill
            sizes={sizes}
            preload={preload}
            className="object-cover object-top"
          />
        </Tilt>
      ) : (
        <Tilt className="grid place-items-center p-6 text-center">
          <span aria-hidden="true" className="text-heading font-medium tracking-tight">
            {title}
          </span>
        </Tilt>
      )}
    </div>
  );
}
