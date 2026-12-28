import { cn } from "@/lib/cn";
import { getSkills } from "@/lib/content";
import { skillLogos } from "@/lib/skill-logos";

// Where each logo starts, in percent of the screen, and its size in pixels. Neighbours in
// this list are far apart, so the logos stay spread out when some skills are missing.
const places = [
  { left: 5, top: 16, size: 46 },
  { left: 88, top: 62, size: 52 },
  { left: 42, top: 82, size: 38 },
  { left: 62, top: 12, size: 34 },
  { left: 18, top: 60, size: 54 },
  { left: 94, top: 22, size: 40 },
  { left: 50, top: 44, size: 32 },
  { left: 74, top: 86, size: 44 },
  { left: 28, top: 26, size: 36 },
  { left: 8, top: 86, size: 40 },
  { left: 80, top: 38, size: 32 },
  { left: 36, top: 8, size: 42 },
  { left: 58, top: 66, size: 48 },
  { left: 2, top: 42, size: 34 },
  { left: 70, top: 54, size: 36 },
  { left: 30, top: 94, size: 46 },
];

// Logos of the skills in the database, drifting behind every public page. Skills that are
// still being learned are left out. Only CSS moves them, so no JavaScript is needed.
export async function SkillBackground() {
  const known = new Set(
    (await getSkills()).filter((skill) => skill.level !== "LEARNING").map((skill) => skill.name),
  );
  const logos = skillLogos.filter((logo) => known.has(logo.skill)).slice(0, places.length);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden perspective-[900px]">
      {logos.map((logo, index) => {
        const { left, top, size } = places[index];
        return (
          <svg
            key={logo.path}
            viewBox="0 0 24 24"
            fill={logo.color}
            style={{
              left: `${left}%`,
              top: `${top}%`,
              width: size,
              // A negative delay starts every logo at another point of its route.
              animation: `drift-${(index % 3) + 1} ${26 + (index % 5) * 5}s ease-in-out ${index * -7}s infinite`,
            }}
            // Phones have room for half of them.
            className={cn(
              "absolute opacity-20 motion-reduce:animate-none! max-sm:scale-75 max-sm:opacity-15",
              index % 2 === 1 && "max-sm:hidden",
            )}
          >
            <path d={logo.path} />
          </svg>
        );
      })}
    </div>
  );
}
