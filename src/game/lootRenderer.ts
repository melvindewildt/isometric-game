import { LOOT_BOX_HEIGHT, LOOT_BOX_WIDTH } from "./constants";

const LOOT_DEFS = `
  <defs>
    <linearGradient id="crate-top" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#c88a45" />
      <stop offset="100%" stop-color="#9a6228" />
    </linearGradient>
    <linearGradient id="crate-right" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#8a5520" />
      <stop offset="100%" stop-color="#6b4218" />
    </linearGradient>
    <linearGradient id="crate-left" x1="100%" y1="0%" x2="0%" y2="0%">
      <stop offset="0%" stop-color="#6b4218" />
      <stop offset="100%" stop-color="#4a2e10" />
    </linearGradient>
  </defs>
`;

const TOP_FACE = "32,10 56,22 32,34 8,22";
const LEFT_FACE = "8,40 32,52 32,34 8,22";
const RIGHT_FACE = "56,40 32,52 32,34 56,22";

function createSvgElement<K extends keyof SVGElementTagNameMap>(
  tag: K,
): SVGElementTagNameMap[K] {
  return document.createElementNS("http://www.w3.org/2000/svg", tag);
}

export function injectLootDefs(container: HTMLElement): void {
  const defsSvg = createSvgElement("svg");
  defsSvg.setAttribute("class", "loot-defs");
  defsSvg.setAttribute("aria-hidden", "true");
  defsSvg.innerHTML = LOOT_DEFS;
  container.append(defsSvg);
}

function buildIsometricCrate(svg: SVGSVGElement): void {
  const leftFace = createSvgElement("polygon");
  leftFace.setAttribute("points", LEFT_FACE);
  leftFace.setAttribute("fill", "url(#crate-left)");
  leftFace.setAttribute("stroke", "#3a240c");
  leftFace.setAttribute("stroke-width", "0.5");

  const rightFace = createSvgElement("polygon");
  rightFace.setAttribute("points", RIGHT_FACE);
  rightFace.setAttribute("fill", "url(#crate-right)");
  rightFace.setAttribute("stroke", "#3a240c");
  rightFace.setAttribute("stroke-width", "0.5");

  const topFace = createSvgElement("polygon");
  topFace.setAttribute("points", TOP_FACE);
  topFace.setAttribute("fill", "url(#crate-top)");
  topFace.setAttribute("stroke", "#5a3818");
  topFace.setAttribute("stroke-width", "0.6");

  const strapA = createSvgElement("line");
  strapA.setAttribute("x1", "32");
  strapA.setAttribute("y1", "10");
  strapA.setAttribute("x2", "32");
  strapA.setAttribute("y2", "34");
  strapA.setAttribute("stroke", "#4a3010");
  strapA.setAttribute("stroke-width", "1.2");

  const strapB = createSvgElement("line");
  strapB.setAttribute("x1", "8");
  strapB.setAttribute("y1", "22");
  strapB.setAttribute("x2", "56");
  strapB.setAttribute("y2", "22");
  strapB.setAttribute("stroke", "#4a3010");
  strapB.setAttribute("stroke-width", "1.2");

  const highlight = createSvgElement("polygon");
  highlight.setAttribute("points", "32,13 42,21 32,26 22,21");
  highlight.setAttribute("fill", "#deb070");
  highlight.setAttribute("opacity", "0.3");

  svg.append(leftFace, rightFace, topFace, strapA, strapB, highlight);
}

export function createLootBoxElement(): HTMLDivElement {
  const box = document.createElement("div");
  box.className = "loot-box";

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", `0 0 ${LOOT_BOX_WIDTH} ${LOOT_BOX_HEIGHT}`);
  svg.setAttribute("width", String(LOOT_BOX_WIDTH));
  svg.setAttribute("height", String(LOOT_BOX_HEIGHT));
  svg.setAttribute("class", "loot-box__svg");

  buildIsometricCrate(svg);

  const hpTrack = document.createElement("div");
  hpTrack.className = "loot-box__hp-track";
  const hpBar = document.createElement("div");
  hpBar.className = "loot-box__hp";
  hpTrack.append(hpBar);

  box.append(svg, hpTrack);
  return box;
}

export function createCoinElement(): HTMLDivElement {
  const coin = document.createElement("div");
  coin.className = "coin";

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 20 20");
  svg.setAttribute("width", "20");
  svg.setAttribute("height", "20");
  svg.setAttribute("class", "coin__svg");

  const circle = createSvgElement("circle");
  circle.setAttribute("cx", "10");
  circle.setAttribute("cy", "10");
  circle.setAttribute("r", "8");
  circle.setAttribute("fill", "#f5c842");
  circle.setAttribute("stroke", "#c8960a");
  circle.setAttribute("stroke-width", "1.5");

  const shine = createSvgElement("ellipse");
  shine.setAttribute("cx", "7");
  shine.setAttribute("cy", "7");
  shine.setAttribute("rx", "2.5");
  shine.setAttribute("ry", "1.5");
  shine.setAttribute("fill", "#fff3a0");
  shine.setAttribute("opacity", "0.7");

  const label = createSvgElement("text");
  label.setAttribute("x", "10");
  label.setAttribute("y", "13");
  label.setAttribute("text-anchor", "middle");
  label.setAttribute("font-size", "8");
  label.setAttribute("font-weight", "bold");
  label.setAttribute("fill", "#8a6400");
  label.textContent = "¢";

  svg.append(circle, shine, label);
  coin.append(svg);
  return coin;
}
