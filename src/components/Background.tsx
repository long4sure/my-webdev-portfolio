/** Cursor ring, plus the fixed layers behind the page: glows, dot grid, canvas and grain. */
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
        <div className="dots" />
        <canvas id="field" />
        <div className="grain" />
      </div>
    </>
  );
}
