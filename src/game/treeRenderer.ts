import { TREE_HEIGHT, TREE_WIDTH } from "./constants";

const TREE_DEFS = `
  <defs>
    <linearGradient id="trunk" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#5a3d22" />
      <stop offset="50%" stop-color="#7a5230" />
      <stop offset="100%" stop-color="#4a3018" />
    </linearGradient>
    <linearGradient id="foliage-dark" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2d6b35" />
      <stop offset="100%" stop-color="#1a4522" />
    </linearGradient>
    <linearGradient id="foliage-mid" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4a9e4a" />
      <stop offset="100%" stop-color="#2d7a3a" />
    </linearGradient>
    <linearGradient id="foliage-light" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#7ed67e" />
      <stop offset="100%" stop-color="#4a9e4a" />
    </linearGradient>
  </defs>
`;

function createSvgElement<K extends keyof SVGElementTagNameMap>(
  tag: K,
): SVGElementTagNameMap[K] {
  return document.createElementNS("http://www.w3.org/2000/svg", tag);
}

export function injectTreeDefs(container: HTMLElement): void {
  const defsSvg = createSvgElement("svg");
  defsSvg.setAttribute("class", "tree-defs");
  defsSvg.setAttribute("aria-hidden", "true");
  defsSvg.innerHTML = TREE_DEFS;
  container.append(defsSvg);
}

function buildFoliageLayer(
  svg: SVGSVGElement,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  fill: string,
): void {
  const layer = createSvgElement("ellipse");
  layer.setAttribute("cx", String(cx));
  layer.setAttribute("cy", String(cy));
  layer.setAttribute("rx", String(rx));
  layer.setAttribute("ry", String(ry));
  layer.setAttribute("fill", fill);
  layer.setAttribute("stroke", "#1a4522");
  layer.setAttribute("stroke-width", "0.5");
  svg.append(layer);
}

function buildTreeFigure(svg: SVGSVGElement, variant: number): void {
  const lean = variant % 2 === 0 ? 0 : 2;

  const shadow = createSvgElement("ellipse");
  shadow.setAttribute("cx", String(24 + lean));
  shadow.setAttribute("cy", "62");
  shadow.setAttribute("rx", "14");
  shadow.setAttribute("ry", "4");
  shadow.setAttribute("fill", "#000000");
  shadow.setAttribute("opacity", "0.2");

  const trunk = createSvgElement("path");
  trunk.setAttribute(
    "d",
    `M${22 + lean},58 L${21 + lean},42 Q${24 + lean},38 ${27 + lean},42 L${26 + lean},58 Z`,
  );
  trunk.setAttribute("fill", "url(#trunk)");

  const trunkHighlight = createSvgElement("path");
  trunkHighlight.setAttribute(
    "d",
    `M${23 + lean},42 L${22 + lean},56 L${23.5 + lean},56 L${24 + lean},42 Z`,
  );
  trunkHighlight.setAttribute("fill", "#8a6240");
  trunkHighlight.setAttribute("opacity", "0.45");

  svg.append(shadow, trunk, trunkHighlight);

  buildFoliageLayer(svg, 24 + lean, 40, 20, 11, "url(#foliage-dark)");
  buildFoliageLayer(svg, 24 + lean, 30, 17, 10, "url(#foliage-mid)");
  buildFoliageLayer(svg, 24 + lean, 20, 13, 8, "url(#foliage-light)");

  const tip = createSvgElement("circle");
  tip.setAttribute("cx", String(24 + lean));
  tip.setAttribute("cy", "12");
  tip.setAttribute("r", "4");
  tip.setAttribute("fill", "#8ed68e");
  tip.setAttribute("opacity", "0.85");
  svg.append(tip);
}

export function createTreeElement(
  gridX: number,
  gridY: number,
): HTMLDivElement {
  const tree = document.createElement("div");
  tree.className = "tree";
  tree.dataset.x = String(gridX);
  tree.dataset.y = String(gridY);

  const variant = (gridX * 7 + gridY * 13) % 4;

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", `0 0 ${TREE_WIDTH} ${TREE_HEIGHT}`);
  svg.setAttribute("width", String(TREE_WIDTH));
  svg.setAttribute("height", String(TREE_HEIGHT));
  svg.setAttribute("class", "tree__svg");

  buildTreeFigure(svg, variant);
  tree.append(svg);

  return tree;
}
