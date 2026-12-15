import { lazy, Suspense } from "react";
import { LoadError } from "./Viewer3D";

// Shares the lazy three.js chunk with the 3D viewer.
const EditorView = lazy(() => import("../edit/Editor"));

export function Editor() {
  return (
    <LoadError>
      <Suspense fallback={<main className="page"><h1>Editor</h1><p>Loading editor...</p></main>}>
        <EditorView />
      </Suspense>
    </LoadError>
  );
}
