import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { SkipLink } from "@/components/ui/SkipLink";

export default function InternalLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SkipLink />
      <SmoothScroll>{children}</SmoothScroll>
    </>
  );
}
