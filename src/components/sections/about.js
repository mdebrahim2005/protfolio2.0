import Image from "next/image";
import { Section } from "@/components/layout/section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/cn";
import { getProfile } from "@/lib/content";
import { mediaUrl } from "@/lib/media";

export async function About() {
  const { about, aboutImage, location, studying, goal } = await getProfile();
  const facts = [
    ["Based in", location],
    ["Studying", studying],
    ["Working towards", goal],
  ].filter(([, detail]) => detail);

  return (
    <Section id="about" title="About me">
      <div className={cn("grid gap-10 lg:gap-20", aboutImage && "md:grid-cols-[2fr_3fr]")}>
        {aboutImage && (
          <Reveal className="relative aspect-4/5 overflow-hidden rounded-card bg-raised">
            <Image
              src={mediaUrl(aboutImage.id)}
              alt={aboutImage.alt}
              fill
              sizes="(min-width: 768px) 40vw, 100vw"
              className="object-cover"
            />
          </Reveal>
        )}
        <div className="self-center">
          <div className="grid max-w-prose gap-5 text-lead">
            {about.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          {facts.length > 0 && (
            <dl className="mt-10 border-t border-border">
              {facts.map(([term, detail]) => (
                <div key={term} className="grid gap-1 border-b border-border py-4 sm:grid-cols-[10rem_1fr]">
                  <dt className="text-muted">{term}</dt>
                  <dd className="font-medium">{detail}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </Section>
  );
}
