/** Small git branch above the "How I work" steps, with every node on. */
export default function BranchGraph() {
  return (
    <svg className="pgraph" viewBox="0 0 400 70" aria-hidden="true">
      <path className="il-line" d="M10,52 H390" />
      <path className="il-feature" d="M40,52 C40,30 50,24 70,24 H330 C350,24 360,30 360,52" />
      <circle className="il-ink" cx="40" cy="52" r="4" />
      {[90, 170, 250, 330].map((x) => (
        <circle key={x} className="pnode on" cx={x} cy="24" r="6" />
      ))}
      <circle className="pnode merge on" cx="360" cy="52" r="7" />
    </svg>
  );
}
