import { CHARACTER_HEIGHT, CHARACTER_WIDTH } from "./constants";
import type { PlayerId } from "./types";

export type CharacterVariant = "blue" | "orange";

const CHARACTER_DEFS = `
  <defs>
    <linearGradient id="skin-tone" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#f5d0b0" />
      <stop offset="100%" stop-color="#d4a574" />
    </linearGradient>
    <linearGradient id="pants" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#4a4a5a" />
      <stop offset="100%" stop-color="#2a2a38" />
    </linearGradient>
    <linearGradient id="shirt-blue" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#6eb5ff" />
      <stop offset="100%" stop-color="#2a6eb8" />
    </linearGradient>
    <linearGradient id="shirt-orange" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffb347" />
      <stop offset="100%" stop-color="#c46a1a" />
    </linearGradient>
  </defs>
`;

function createSvgElement<K extends keyof SVGElementTagNameMap>(
  tag: K,
): SVGElementTagNameMap[K] {
  return document.createElementNS("http://www.w3.org/2000/svg", tag);
}

export function injectCharacterDefs(container: HTMLElement): void {
  const defsSvg = createSvgElement("svg");
  defsSvg.setAttribute("class", "character-defs");
  defsSvg.setAttribute("aria-hidden", "true");
  defsSvg.innerHTML = CHARACTER_DEFS;
  container.append(defsSvg);
}

function buildCharacterFigure(svg: SVGSVGElement, variant: CharacterVariant): void {
  const shirtFill = variant === "blue" ? "url(#shirt-blue)" : "url(#shirt-orange)";

  const shadow = createSvgElement("ellipse");
  shadow.setAttribute("cx", "12");
  shadow.setAttribute("cy", "35");
  shadow.setAttribute("rx", "7");
  shadow.setAttribute("ry", "2.5");
  shadow.setAttribute("fill", "#000000");
  shadow.setAttribute("opacity", "0.25");

  const legLeft = createSvgElement("path");
  legLeft.setAttribute("d", "M10,28 L9,35 L11,35 Z");
  legLeft.setAttribute("fill", "url(#pants)");

  const legRight = createSvgElement("path");
  legRight.setAttribute("d", "M14,28 L13,35 L15,35 Z");
  legRight.setAttribute("fill", "url(#pants)");

  const torso = createSvgElement("path");
  torso.setAttribute("d", "M8,18 L16,18 L15,28 L9,28 Z");
  torso.setAttribute("fill", shirtFill);
  torso.setAttribute("stroke", "rgba(0,0,0,0.25)");
  torso.setAttribute("stroke-width", "0.5");

  const armLeft = createSvgElement("path");
  armLeft.setAttribute("d", "M8,19 L5,24 L6,25 L9,21 Z");
  armLeft.setAttribute("fill", shirtFill);

  const armRight = createSvgElement("path");
  armRight.setAttribute("d", "M16,19 L19,24 L18,25 L15,21 Z");
  armRight.setAttribute("fill", shirtFill);

  const neck = createSvgElement("rect");
  neck.setAttribute("x", "10.5");
  neck.setAttribute("y", "15");
  neck.setAttribute("width", "3");
  neck.setAttribute("height", "3");
  neck.setAttribute("fill", "url(#skin-tone)");

  const head = createSvgElement("circle");
  head.setAttribute("cx", "12");
  head.setAttribute("cy", "11");
  head.setAttribute("r", "5");
  head.setAttribute("fill", "url(#skin-tone)");
  head.setAttribute("stroke", "rgba(0,0,0,0.2)");
  head.setAttribute("stroke-width", "0.5");

  const hair = createSvgElement("path");
  hair.setAttribute("d", "M7,11 Q7,5 12,5 Q17,5 17,11 Q15,7 12,6.5 Q9,7 7,11");
  hair.setAttribute("fill", "#3d2b1f");

  const eyeLeft = createSvgElement("circle");
  eyeLeft.setAttribute("cx", "10.2");
  eyeLeft.setAttribute("cy", "11");
  eyeLeft.setAttribute("r", "0.7");
  eyeLeft.setAttribute("fill", "#2a2a2a");

  const eyeRight = createSvgElement("circle");
  eyeRight.setAttribute("cx", "13.8");
  eyeRight.setAttribute("cy", "11");
  eyeRight.setAttribute("r", "0.7");
  eyeRight.setAttribute("fill", "#2a2a2a");

  svg.append(
    shadow,
    legLeft,
    legRight,
    torso,
    armLeft,
    armRight,
    neck,
    head,
    hair,
    eyeLeft,
    eyeRight,
  );
}

export function createCharacterElement(
  id: PlayerId,
  variant: CharacterVariant,
): HTMLDivElement {
  const character = document.createElement("div");
  character.className = `character character--${variant}`;
  character.dataset.player = id;

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", `0 0 ${CHARACTER_WIDTH} ${CHARACTER_HEIGHT}`);
  svg.setAttribute("width", String(CHARACTER_WIDTH));
  svg.setAttribute("height", String(CHARACTER_HEIGHT));
  svg.setAttribute("class", "character__svg");

  buildCharacterFigure(svg, variant);
  character.append(svg);

  return character;
}
