import { useEffect, useRef, useState } from "react";
import { TransformComponent, TransformWrapper } from "react-zoom-pan-pinch";
import type { Highlight } from "../lib/graph";

interface Props {
  url: string;
  highlight: Highlight | null;
  isolate: boolean;
  onSelect: (id: string) => void;
  label: (id: string) => string;
}

/** Renders the SVG and drives highlight state through classes on [data-id] elements. */
export function Diagram({ url, highlight, isolate, onSelect, label }: Props) {
  const [svg, setSvg] = useState("");
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(url).then((r) => r.text()).then(setSvg);
  }, [url]);

  useEffect(() => {
    host.current?.querySelectorAll<SVGElement>("[data-id]").forEach((el) => {
      el.setAttribute("tabindex", "0");
      el.setAttribute("role", "button");
      el.setAttribute("aria-label", label(el.dataset.id!));
    });
  }, [svg, label]);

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

  const key = (e: React.KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const id = (e.target as SVGElement).dataset?.id;
    if (!id) return;
    e.preventDefault();
    onSelect(id);
  };

  return (
    <TransformWrapper minScale={0.5} maxScale={8} doubleClick={{ disabled: true }}>
      <TransformComponent wrapperClass="diagram-wrap" contentClass="diagram-content">
        <div ref={host} className="diagram" onClick={click} onKeyDown={key} dangerouslySetInnerHTML={{ __html: svg }} />
      </TransformComponent>
    </TransformWrapper>
  );
}
