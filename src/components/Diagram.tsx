import { useEffect, useRef, useState } from "react";
import { TransformComponent, TransformWrapper } from "react-zoom-pan-pinch";
import type { Highlight } from "../lib/graph";

interface Props {
  url: string;
  highlight: Highlight | null;
  isolate: boolean;
  onSelect: (id: string) => void;
}

/** Renders the SVG and drives highlight state through classes on [data-id] elements. */
export function Diagram({ url, highlight, isolate, onSelect }: Props) {
  const [svg, setSvg] = useState("");
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(url).then((r) => r.text()).then(setSvg);
  }, [url]);

  useEffect(() => {
    const root = host.current;
    if (!root) return;
    root.classList.toggle("has-highlight", !!highlight);
    root.classList.toggle("isolate", isolate);
    root.querySelectorAll<SVGElement>("[data-id]").forEach((el) => {
      const id = el.dataset.id!;
      const on = !!highlight && (highlight.connections.has(id) || highlight.parts.has(id));
      el.classList.toggle("on", on);
    });
  }, [svg, highlight, isolate]);

  const click = (e: React.MouseEvent) => {
    const el = (e.target as Element).closest("[data-id]") as SVGElement | null;
    if (el?.dataset.id) onSelect(el.dataset.id);
  };

  return (
    <TransformWrapper minScale={0.5} maxScale={8} doubleClick={{ disabled: true }}>
      <TransformComponent wrapperClass="diagram-wrap" contentClass="diagram-content">
        <div ref={host} className="diagram" onClick={click} dangerouslySetInnerHTML={{ __html: svg }} />
      </TransformComponent>
    </TransformWrapper>
  );
}
