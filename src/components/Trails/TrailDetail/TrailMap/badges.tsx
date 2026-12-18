// Pastilles des points de la carte, partagées avec la légende (MapLegend)
// Utils
import { ReactNode } from "react";
import { IconBed, IconClockHour4, IconDroplet, IconToolsKitchen2 } from "@tabler/icons-react";

// Assets
import classes from "./TrailMap.module.css";

interface BadgeProps {
  children: ReactNode;
  variant: "start" | "finish" | "km" | "aid" | "cutoff" | "stage";
  title?: string;
}

function Badge({ children, variant, title }: BadgeProps) {
  return (
    <span className={classes.badge} data-variant={variant} title={title} aria-label={title}>
      {children}
    </span>
  );
}

Badge.defaultProps = {
  title: undefined,
};

export function StartBadge({ title, loop }: { title?: string; loop?: boolean }) {
  return (
    <Badge variant="start" title={title}>
      {loop ? "D/A" : "D"}
    </Badge>
  );
}

StartBadge.defaultProps = { title: undefined, loop: false };

export function FinishBadge({ title }: { title?: string }) {
  return (
    <Badge variant="finish" title={title}>
      A
    </Badge>
  );
}

FinishBadge.defaultProps = { title: undefined };

export function KmBadge({ km, title }: { km: number; title?: string }) {
  return (
    <Badge variant="km" title={title}>
      {km}
    </Badge>
  );
}

KmBadge.defaultProps = { title: undefined };

export function AidBadge({ full, title }: { full: boolean; title?: string }) {
  return (
    <Badge variant="aid" title={title}>
      {full ? <IconToolsKitchen2 size={12} /> : <IconDroplet size={12} />}
    </Badge>
  );
}

AidBadge.defaultProps = { title: undefined };

export function CutoffBadge({ title }: { title?: string }) {
  return (
    <Badge variant="cutoff" title={title}>
      <IconClockHour4 size={12} />
    </Badge>
  );
}

CutoffBadge.defaultProps = { title: undefined };

export function StageBadge({ title }: { title?: string }) {
  return (
    <Badge variant="stage" title={title}>
      <IconBed size={12} />
    </Badge>
  );
}

StageBadge.defaultProps = { title: undefined };

// Chevron du sens de parcours (même dessin que l'image de la couche « flèches »)
export function DirectionChevron() {
  return (
    <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden>
      <rect width="18" height="12" fill="#e30613" />
      <path d="M6 2 L11 6 L6 10" fill="none" stroke="#fff" strokeWidth="2" />
    </svg>
  );
}
