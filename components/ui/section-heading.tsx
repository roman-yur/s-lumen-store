import type * as React from "react";
import { cn } from "@/lib/utils";

export interface SectionHeadingProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  subtitle?: string;
  as?: "h1" | "h2" | "h3";
  align?: "left" | "center";
}

function SectionHeading({
  title,
  subtitle,
  as: Heading = "h2",
  align = "left",
  className,
  ...props
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
      {...props}
    >
      <Heading className="font-display text-3xl font-semibold text-foreground md:text-4xl">
        {title}
      </Heading>
      {subtitle ? (
        <p className="mt-3 text-base text-muted-foreground md:text-lg">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}

export { SectionHeading };
