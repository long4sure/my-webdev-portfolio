import type { IllustrationType, Project } from "@/content/site";

const VIEW_BOXES: Record<IllustrationType, string> = {
  dashboard: "0 0 400 300",
  reskin: "0 0 400 300",
  conversions: "0 0 400 300",
  reporting: "0 0 400 250",
};

/** Figure with its caption. The svg is empty until the drawings are added. */
export default function Illustration({ type, caption }: Project["illustration"]) {
  return (
    <figure className="illo" data-illo={type}>
      <svg viewBox={VIEW_BOXES[type]} role="img" aria-label={caption} />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
