import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/projects";
import { cn } from "@/lib/utils";

export function ProjectCard({
  project,
  index,
  className,
  ratio = "aspect-[4/3]",
  reveal = true,
  compact = false,
}: {
  project: Project;
  index: number;
  className?: string;
  ratio?: string;
  reveal?: boolean;
  /** smaller type + image sizes, used when four cards share a row */
  compact?: boolean;
}) {
  return (
    <Link href={`/portfolio/${project.slug}`} data-cursor="View" {...(reveal ? { "data-fade": "" } : {})} className={cn("group block", className)}>
      <div className={cn("relative overflow-hidden bg-charcoal", compact ? "rounded-[1.25rem]" : "rounded-[1.75rem]", ratio)}>
        <Image
          src={project.image}
          alt={`${project.title}, ${project.type} case study by Nexvora Solutions`}
          fill
          sizes={compact ? "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" : "(min-width: 768px) 50vw, 100vw"}
          className="object-cover transition-transform duration-[900ms] ease-[var(--ease-expo)] group-hover:scale-[1.04]"
        />
        <span
          className={cn(
            "absolute flex items-center justify-center rounded-full bg-primary text-primary-foreground opacity-0 transition-opacity duration-300 group-hover:opacity-100",
            compact ? "right-3 top-3 size-10" : "right-5 top-5 size-12",
          )}
        >
          <ArrowUpRight className={compact ? "size-4" : "size-5"} />
        </span>
      </div>
      <div className={cn("flex items-start justify-between", compact ? "mt-4 gap-3" : "mt-5 gap-6")}>
        <div className="min-w-0">
          <h3 className={cn("font-semibold tracking-tight transition-colors duration-300 group-hover:text-primary", compact ? "text-lg md:text-xl" : "text-2xl md:text-3xl")}>
            {project.title}
          </h3>
          <p className={cn("text-muted-foreground", compact ? "mt-1.5 line-clamp-2 text-sm" : "mt-2 max-w-sm")}>{project.tagline}</p>
        </div>
        {!compact && (
          <span className="mono-label shrink-0 pt-2 text-right">
            {project.type}
            <br />
            <span className="text-foreground/40">0{index + 1}</span>
          </span>
        )}
      </div>
      {compact && <p className="mono-label mt-3 text-[0.8rem]">{project.type}</p>}
    </Link>
  );
}
