import type { Confidence } from "../../lib/types";

export const Badge = ({ c }: { c: Confidence }) => <span className={`badge badge-${c}`}>{c}</span>;
