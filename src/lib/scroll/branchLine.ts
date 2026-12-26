import { onMeasure, onUpdate, type ScrollFrame, type Unsubscribe } from "./engine";
import { clamp01, cssNumber, documentTop, pinnedScreen } from "./utils";

interface Branch {
  path: SVGPathElement;
  length: number;
  /** [length along the path, y] pairs, so scrolling never has to query the path. */
  samples: [number, number][];
  lastOffset: number;
}

interface CommitNode {
  circle: SVGCircleElement;
  y: number;
  on: boolean;
}

/** Length of the branch that lies above `y`. */
function lengthAt({ samples, length }: Branch, y: number): number {
  if (y <= samples[0][1]) return 0;
  if (y >= samples[samples.length - 1][1]) return length;
  let low = 0;
  let high = samples.length - 1;
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if (samples[middle][1] <= y) low = middle;
    else high = middle;
  }
  const [l0, y0] = samples[low];
  const [l1, y1] = samples[high];
  return y1 === y0 ? l1 : l0 + ((l1 - l0) * (y - y0)) / (y1 - y0);
}

/** The git branch line: trunk, feature branches, commit nodes and the moving tip. */
export function setupBranchLine(): Unsubscribe {
  const inner = document.querySelector<HTMLElement>(".story-inner");
  const rail = inner?.querySelector<SVGSVGElement>(".rail");
  const trunk = inner?.querySelector<HTMLElement>(".trunk");
  const trunkFill = inner?.querySelector<HTMLElement>(".trunk-fill");
  const tip = inner?.querySelector<HTMLElement>(".rail-tip");
  const pinRail = inner?.querySelector<SVGSVGElement>(".pin-rail");
  if (!inner || !rail || !trunk || !trunkFill || !tip) return () => {};

  let innerTop = 0;
  let first = 0;
  let span = 1;
  let branches: Branch[] = [];
  let nodes: CommitNode[] = [];

  function clear() {
    rail!.replaceChildren();
    pinRail?.replaceChildren();
    pinRail?.removeAttribute("style");
    for (const attribute of ["width", "height", "viewBox"]) rail!.removeAttribute(attribute);
    for (const element of [trunk!, trunkFill!, tip!]) element.removeAttribute("style");
    branches = [];
    nodes = [];
  }

  /** Middle of the element's first line, from the top of the story. */
  function lineCentre(element: Element) {
    const { height } = element.getBoundingClientRect();
    const lineHeight = parseFloat(getComputedStyle(element).lineHeight) || height;
    return documentTop(element) - innerTop + Math.min(height, lineHeight) / 2;
  }

  function measure() {
    // Drop the old line first, so a taller one from before cannot stretch the page.
    clear();

    const width = cssNumber(inner!, "--rail");
    const mainX = cssNumber(inner!, "--main-x");
    const featureX = cssNumber(inner!, "--feat-x");
    const height = inner!.offsetHeight;
    innerTop = documentTop(inner!);

    let markup = "";
    const points: { x: number; y: number; r: number; className: string }[] = [];
    const pinnedNodes: CommitNode[] = [];
    const commits: number[] = [];

    inner!.querySelectorAll<HTMLElement>(".chapter").forEach((chapter) => {
      const commit = chapter.querySelector("[data-commit]");
      if (!commit) return;
      const y = lineCentre(commit);
      commits.push(y);
      const screen = pinnedScreen(commit);
      if (screen && pinRail) {
        // This node goes inside the pinned screen, so it stays level with the heading.
        const left = mainX - (screen.getBoundingClientRect().left - inner!.getBoundingClientRect().left);
        pinRail.style.left = `${left}px`;
        pinRail.style.top = `${y - (documentTop(chapter) - innerTop)}px`;
        pinRail.innerHTML = `<circle class="node" r="6.5"/>`;
        pinnedNodes.push({ circle: pinRail.querySelector("circle")!, y, on: false });
        return;
      }
      if (!chapter.classList.contains("project")) {
        points.push({ x: mainX, y, r: 6.5, className: "node" });
        return;
      }
      const top = documentTop(chapter) - innerTop;
      const fork = top + 28;
      const merge = top + chapter.offsetHeight - 28;
      const d = `M${mainX},${fork} C${mainX},${fork + 26} ${featureX},${fork + 22} ${featureX},${fork + 50} L${featureX},${merge - 50} C${featureX},${merge - 22} ${mainX},${merge - 26} ${mainX},${merge}`;
      markup += `<path class="feature-track" d="${d}"/><path class="feature" d="${d}"/>`;
      points.push(
        { x: mainX, y: fork, r: 4.5, className: "node" },
        { x: featureX, y, r: 6.5, className: "node feat" },
        { x: mainX, y: merge, r: 4.5, className: "node" },
      );
    });
    if (!commits.length) return;

    first = commits[0];
    span = Math.max(1, commits[commits.length - 1] - first);

    for (const { x, y, r, className } of points) {
      markup += `<circle class="${className}" cx="${x}" cy="${y}" r="${r}"/>`;
    }
    rail!.setAttribute("width", String(width));
    rail!.setAttribute("height", String(height));
    rail!.setAttribute("viewBox", `0 0 ${width} ${height}`);
    rail!.innerHTML = markup;

    trunk!.style.cssText = `left:${mainX - 1}px;top:${first}px;height:${span}px`;
    tip!.style.left = `${mainX}px`;
    tip!.style.top = `${first}px`;

    branches = [...rail!.querySelectorAll<SVGPathElement>(".feature")].map((path) => {
      const length = path.getTotalLength();
      const samples: [number, number][] = [];
      for (let l = 0; l < length; l += 6) samples.push([l, path.getPointAtLength(l).y]);
      samples.push([length, path.getPointAtLength(length).y]);
      path.style.strokeDasharray = String(length);
      path.style.strokeDashoffset = String(length);
      return { path, length, samples, lastOffset: length };
    });
    nodes = [...rail!.querySelectorAll<SVGCircleElement>(".node")].map((circle, i) => ({
      circle,
      y: points[i].y,
      on: false,
    }));
    nodes.push(...pinnedNodes);
  }

  function update({ scrollY, viewportHeight, reducedMotion }: ScrollFrame) {
    const tipY = reducedMotion ? Infinity : scrollY + viewportHeight * 0.62 - innerTop;
    const progress = clamp01((tipY - first) / span);
    trunkFill!.style.transform = `scaleY(${progress.toFixed(4)})`;
    tip!.style.transform = `translate3d(-50%,${(progress * span).toFixed(1)}px,0)`;
    tip!.style.opacity = reducedMotion ? "0" : "1";

    for (const branch of branches) {
      const offset = branch.length - lengthAt(branch, tipY);
      if (offset === branch.lastOffset) continue;
      // Skip tiny steps, but never the last one.
      if (Math.abs(offset - branch.lastOffset) <= 0.4 && offset !== 0) continue;
      branch.lastOffset = offset;
      branch.path.style.strokeDashoffset = offset.toFixed(1);
    }
    for (const node of nodes) {
      const on = node.y <= tipY;
      if (on === node.on) continue;
      node.on = on;
      node.circle.classList.toggle("on", on);
    }
  }

  const stop = [onMeasure(measure), onUpdate(update)];
  return () => {
    stop.forEach((unsubscribe) => unsubscribe());
    clear();
  };
}
