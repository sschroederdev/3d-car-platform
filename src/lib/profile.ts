import { DECODERS, type DecoderId, type Field } from "./codes";
import { decodeSerial } from "./serial";
import type { CarProfile } from "./types";

const SERIAL_LABELS = [["engine", "Engine"], ["year", "Year"], ["plant", "Plant"], ["body", "Body"], ["sequence", "Unit number"]] as const;

export const isDecoder = (id: string): id is DecoderId => Object.hasOwn(DECODERS, id);

/**
 * Decodes one value with the field's decoder. Null when the value does not have the decoder's shape.
 * The photo decoder has nothing to decode and returns an empty list for any non-empty value.
 */
export function decodeValue(decoder: string, value: string): Field[] | null {
  if (!value.trim() || !isDecoder(decoder)) return null;
  if (decoder === "photo") return [];
  if (decoder === "serial") {
    const s = decodeSerial(value);
    if (!s) return null;
    return SERIAL_LABELS.map(([k, label]) => ({ label, code: s[k].code, value: s[k].value, certainty: s[k].certainty, source: s[k].source }));
  }
  return DECODERS[decoder](value);
}

// Repo rule: no em dashes in docs or UI copy.
const EM_DASH = /—/;

/** Build-time checks for data/<vehicle>/profile.json. */
export function profileErrors(p: CarProfile, partIds: Set<string>): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const f of p.fields) {
    const at = `profile ${f.id}`;
    if (seen.has(f.id)) errors.push(`${at}: duplicate field id`);
    seen.add(f.id);
    if (!isDecoder(f.decoder)) errors.push(`${at}: unknown decoder "${f.decoder}"`);
    for (const k of ["label", "where", "photo"] as const) if (!f[k]?.trim()) errors.push(`${at}: empty ${k}`);
    if (f.value !== null) {
      if (!f.source_ref?.trim()) errors.push(`${at}: a value needs a source_ref (who read it, from what)`);
      else if (decodeValue(f.decoder, f.value) === null) errors.push(`${at}: "${f.value}" is not a valid ${f.decoder} code`);
    }
    if (!f.affects.length) errors.push(`${at}: say what it affects`);
    f.affects.forEach((d, i) => {
      if (!d.why.trim()) errors.push(`${at} affects ${i}: empty why`);
      if (!d.source_ref.trim() || /PLACEHOLDER/i.test(d.source_ref)) errors.push(`${at} affects ${i}: needs a source_ref`);
      for (const id of d.part_ids) if (!partIds.has(id)) errors.push(`${at} affects ${i}: unknown part ${id}`);
    });
  }
  if (EM_DASH.test(JSON.stringify(p))) errors.push(`profile ${p.id}: em dash in text`);
  return errors;
}

/** Every profile field that decides a part, for the part page. */
export function fieldsForPart(p: CarProfile, partId: string) {
  return p.fields.filter((f) => f.affects.some((d) => d.part_ids.includes(partId)));
}

// Values typed on the page stay on this device until they go into profile.json by pull request.
const KEY = "crp-profile-draft";

export function loadDraft(storage: Pick<Storage, "getItem"> | undefined = globalThis.localStorage): Record<string, string> {
  try {
    const raw: unknown = JSON.parse(storage?.getItem(KEY) ?? "{}");
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
    return Object.fromEntries(Object.entries(raw).filter((e): e is [string, string] => typeof e[1] === "string"));
  } catch {
    return {};
  }
}

export function saveDraft(draft: Record<string, string>, storage: Pick<Storage, "setItem"> | undefined = globalThis.localStorage) {
  try {
    storage?.setItem(KEY, JSON.stringify(draft));
  } catch {
    // Private mode or full storage: the page still works, the values just do not persist.
  }
}
