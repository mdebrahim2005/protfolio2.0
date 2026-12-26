import { cn } from "@/lib/cn";

const tones = {
  neutral: "border-border text-muted",
  accent: "border-accent text-accent",
  success: "border-success text-success",
  danger: "border-danger text-danger",
};

export function Badge({ tone = "neutral", className, ...props }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-0.5 text-small font-medium",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
