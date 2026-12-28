import Image from "next/image";
import { Container } from "@/components/layout/container";
import { AnimatedText } from "@/components/motion/animated-text";
import { Button } from "@/components/ui/button";
import { getProfile } from "@/lib/content";
import { mediaUrl } from "@/lib/media";

// The photo fades into the page: at the bottom on phones, and also at the sides on wider screens.
// On tablets it is narrower than the screen, so that the heading does not cover the face.
const fade =
  "mask-[linear-gradient(to_top,transparent_18%,black_60%)] sm:mask-[linear-gradient(to_right,transparent,black_25%,black_75%,transparent),linear-gradient(to_top,transparent_18%,black_60%)] sm:mask-intersect lg:mask-[linear-gradient(to_right,transparent,black_38%,black_72%,transparent),linear-gradient(to_top,transparent,black_35%)]";

// Always dark, because the photo was taken at night.
export async function Hero() {
  const { headline, intro, heroImage } = await getProfile();

  return (
    <section
      data-theme="dark"
      aria-labelledby="hero-heading"
      className="relative isolate flex min-h-[calc(100svh-4.5rem)] overflow-hidden bg-background text-foreground"
    >
      {heroImage && (
        <div className={`absolute inset-x-0 top-0 -z-10 h-[calc(46svh+5rem)] sm:mx-auto sm:w-[52svh] lg:left-[42%] lg:h-full lg:w-auto ${fade}`}>
          <Image
            src={mediaUrl(heroImage.id)}
            alt={heroImage.alt}
            fill
            preload
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="object-cover object-[50%_16%]"
          />
        </div>
      )}
      <Container className="flex flex-col justify-end pt-[46svh] pb-12 lg:justify-center lg:pt-10 lg:pb-20">
        <h1 id="hero-heading" className="max-w-[10.5em] text-display">
          <AnimatedText text={headline} immediate />
        </h1>
        <p className="mt-5 max-w-lg text-lead text-pretty text-muted">{intro}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button href="/#projects">See my projects</Button>
          <Button href="/#contact" variant="secondary">
            Contact me
          </Button>
        </div>
      </Container>
    </section>
  );
}
