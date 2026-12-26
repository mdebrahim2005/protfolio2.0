import Image from "next/image";
import { Container } from "@/components/layout/container";
import { FocusIn } from "@/components/motion/focus-in";
import { Button } from "@/components/ui/button";
import { getProfile } from "@/lib/content";
import { mediaUrl } from "@/lib/media";
import { Bokeh } from "./bokeh";

// The text is not animated, so it is readable the moment the page arrives.
export async function Hero() {
  const { headline, intro, heroImage } = await getProfile();

  return (
    <section aria-labelledby="hero-heading" className="overflow-hidden">
      <Container className="grid items-center gap-16 py-12 md:py-16 lg:grid-cols-[1.35fr_1fr] lg:gap-20">
        <div>
          <h1 id="hero-heading" className="text-display">
            {headline}
          </h1>
          <p className="mt-6 max-w-xl text-lead text-muted">{intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/#projects">See my projects</Button>
            <Button href="/#contact" variant="secondary">
              Contact me
            </Button>
          </div>
        </div>

        {heroImage && (
          <div className="relative mx-auto w-full max-w-72 sm:max-w-sm lg:max-w-none">
            <FocusIn className="relative aspect-5/6 overflow-hidden rounded-card bg-raised">
              <Image
                src={mediaUrl(heroImage.id)}
                alt={heroImage.alt}
                fill
                preload
                sizes="(min-width: 1024px) 430px, (min-width: 640px) 384px, 288px"
                className="object-cover"
              />
            </FocusIn>
            <Bokeh />
          </div>
        )}
      </Container>
    </section>
  );
}
