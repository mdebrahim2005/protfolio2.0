import { Button } from "@/components/ui/button";

// The running site and its code. A project without one of the two shows only the other.
export function ProjectLinks({ project, className }) {
  const links = [
    { href: project.liveUrl, label: "Live site", variant: "primary" },
    { href: project.repoUrl, label: "GitHub", variant: "secondary" },
  ].filter((link) => link.href);
  if (links.length === 0) return null;

  return (
    <div className={className}>
      <div className="flex flex-wrap gap-3">
        {links.map(({ href, label, variant }) => (
          <Button key={label} href={href} variant={variant} target="_blank" rel="noopener noreferrer">
            {label}
            <span className="sr-only"> of {project.title} (opens in a new tab)</span>
          </Button>
        ))}
      </div>
    </div>
  );
}
