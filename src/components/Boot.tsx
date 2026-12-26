import { site } from "@/content/site";

/**
 * Opening sequence, in CSS only: the name rises, the bar loads, the curtain
 * lifts. It never takes clicks, and clears by itself without JavaScript.
 */
export default function Boot() {
  return (
    <div className="boot" aria-hidden="true">
      <div className="boot-name">
        {[...site.labels.fullName].map((letter, i) => (
          <span key={i} style={{ animationDelay: `${(i * 0.035).toFixed(3)}s` }}>
            {letter === " " ? "\u00a0" : letter}
          </span>
        ))}
      </div>
      <div className="boot-bar" />
    </div>
  );
}
