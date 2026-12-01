import { cn } from '@marigold/system';

// Three placeholder bars, for teasers that link to the Skeleton page.
export const SkeletonIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={cn('size-5', className)}
  >
    <rect width="18" height="4" x="3" y="4" rx="1" />
    <rect width="12" height="4" x="3" y="11" rx="1" />
    <rect width="15" height="4" x="3" y="18" rx="1" />
  </svg>
);
