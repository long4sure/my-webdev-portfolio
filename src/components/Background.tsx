/** Stars that twinkle, in CSS: left %, top %, size in px and delay in seconds. */
const TWINKLING_STARS = [
  [3, 18, 3, 0], [6, 64, 2, 2.1], [42, 9, 2, 3.4], [67, 12, 3, 2.7],
  [84, 9, 2.5, 3.9], [95, 45, 3, 0.9], [97, 78, 2.5, 3.1],
];

/**
 * Cursor ring, plus the fixed layers behind the page: glows, dot grid (light)
 * or stars (dark), canvas and grain.
 */
export default function Background() {
  return (
    <>
      <div className="cursor" aria-hidden="true" />
      <div className="bg" aria-hidden="true">
        <div className="glows">
          <div className="gset on">
            <div className="glow a" />
            <div className="glow b" />
            <div className="glow c" />
          </div>
          <div className="gset">
            <div className="glow a" />
            <div className="glow b" />
            <div className="glow c" />
          </div>
        </div>
        <div className="stars">
          <div className="star-layer">
            <canvas />
          </div>
          <div className="star-layer">
            <canvas />
            {TWINKLING_STARS.map(([left, top, size, delay]) => (
              <i
                key={left}
                style={{ left: `${left}%`, top: `${top}%`, width: size, height: size, animationDelay: `${delay}s` }}
              />
            ))}
          </div>
          <div className="shooting-star" />
        </div>
        <div className="dots" />
        <canvas id="field" />
        <div className="grain" />
      </div>
    </>
  );
}
