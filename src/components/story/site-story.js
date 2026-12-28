import Image, { getImageProps } from "next/image";
import { Container } from "@/components/layout/container";
import { AnimatedText } from "@/components/motion/animated-text";
import { Button } from "@/components/ui/button";
import { getProfile, getSkills } from "@/lib/content";
import { mediaUrl } from "@/lib/media";
import { skillLevels } from "@/lib/skill-levels";
import { stackLayers } from "@/lib/stack-layers";
import { SceneCanvas } from "./scene-canvas";

// Text sits left on large screens and at the top on phones; the model fills the rest.
const panel = "flex min-h-svh flex-col pt-10 lg:justify-center lg:pt-0 lg:pb-16";

function Layer({ layer, skills }) {
  const known = layer.skills.map((name) => skills.find((skill) => skill.name === name)).filter(Boolean);

  return (
    <div className={panel}>
      <div className="rounded-card bg-background/85 lg:max-w-md lg:bg-transparent">
        <h2 className="text-display"><AnimatedText text={layer.title} /></h2>
        <p className="mt-4 text-lead text-muted">{layer.text}</p>
        <dl className="mt-6 hidden border-t border-border sm:block">
          {known.map((skill) => (
            <div key={skill.name} className="flex justify-between gap-6 border-b border-border py-3">
              <dt className="font-medium">{skill.name}</dt>
              <dd className="text-muted">{skillLevels.find((level) => level.value === skill.level)?.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

// The top of the home page: a website in 3D that comes apart, layer by layer, while you
// scroll. Without WebGL the portrait stays in its place and the text reads the same.
export async function SiteStory() {
  const [{ headline, intro, heroImage }, skills] = await Promise.all([getProfile(), getSkills()]);
  const photo =
    heroImage && getImageProps({ src: mediaUrl(heroImage.id), alt: "", width: 640, height: 768 }).props.src;

  return (
    <section aria-labelledby="hero-heading" className="relative">
      <SceneCanvas photo={photo}>
        {heroImage && (
          <Container className="flex h-full items-end justify-center pb-8 lg:items-center lg:justify-end lg:pb-16">
            <div className="relative aspect-5/6 h-2/5 overflow-hidden rounded-card bg-raised lg:mr-16 lg:h-3/4">
              <Image
                src={mediaUrl(heroImage.id)}
                alt={heroImage.alt}
                fill
                preload
                sizes="(min-width: 1024px) 430px, 288px"
                className="object-cover"
              />
            </div>
          </Container>
        )}
      </SceneCanvas>

      <Container className="relative -mt-[calc(100svh-4rem)]">
        <div className={panel}>
          <div data-intro className="lg:max-w-xl">
            <h1 id="hero-heading" className="text-display">
              <AnimatedText text={headline} immediate />
            </h1>
            <p className="mt-6 max-w-lg text-lead text-muted">{intro}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="/#projects">See my projects</Button>
              <Button href="/#contact" variant="secondary">
                Contact me
              </Button>
            </div>
          </div>
        </div>
        {stackLayers.map((layer) => (
          <Layer key={layer.title} layer={layer} skills={skills} />
        ))}
      </Container>
    </section>
  );
}
