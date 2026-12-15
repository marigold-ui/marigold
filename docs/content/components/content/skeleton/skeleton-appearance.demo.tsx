import { Skeleton, type SkeletonProps } from '@marigold/components';

// Each variant brings its own size, and full-width ones fill this box.
export default (props: SkeletonProps) => (
  <div className="w-64">
    <Skeleton {...props} />
  </div>
);
