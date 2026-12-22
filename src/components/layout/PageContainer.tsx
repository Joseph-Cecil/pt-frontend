import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Page widths, in one place.
 *
 * Every page, the header and the footer share one outer frame so their edges
 * line up at any screen size. The width "tiers" are compositions inside that
 * frame rather than different outer widths:
 *
 * - wide    Browse and work screens (home, search, shop, checkout, staff
 *           dashboards): the full frame, grids gain columns at xl/2xl.
 * - content Service flows: main column plus a sticky aside on lg+
 *           (CONTENT_GRID) instead of one stretched column.
 * - sidebar Account hub and text pages: nav or table of contents on the
 *           left (SIDEBAR_GRID), content on the right; prose capped at PROSE.
 * - narrow  Single-task pages (rate, cancel, order placed): the task card
 *           stays ~576px (NARROW_COLUMN) with a summary panel beside it on
 *           lg+ (NARROW_GRID), so a 1920px screen isn't one thin strip.
 *
 * Below lg everything collapses to a single column with the same gutters.
 */
export const PAGE_FRAME = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 2xl:max-w-[1440px]";

export const CONTENT_GRID =
  "lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-10 xl:grid-cols-[minmax(0,1fr)_22rem] xl:gap-12";

export const SIDEBAR_GRID =
  "lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start lg:gap-10 xl:grid-cols-[17rem_minmax(0,1fr)] xl:gap-14";

export const NARROW_GRID = "lg:grid lg:grid-cols-2 lg:items-start lg:gap-12 xl:gap-16";

export const NARROW_COLUMN = "w-full max-w-xl";

/** Comfortable reading line length for long text. */
export const PROSE = "max-w-[70ch]";

/** Sticky side column offset below the sticky header. */
export const STICKY_ASIDE = "lg:sticky lg:top-24";

type Props = {
  children: ReactNode;
  className?: string;
  as?: ElementType;
};

/** The shared outer frame. Add vertical spacing per page via className. */
const PageContainer = ({ children, className, as: Tag = "div" }: Props) => (
  <Tag className={cn(PAGE_FRAME, className)}>{children}</Tag>
);

export default PageContainer;
