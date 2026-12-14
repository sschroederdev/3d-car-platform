import { Component, lazy, Suspense, type ReactNode } from "react";

// three.js lives in its own chunk, fetched only when this route opens.
const Viewer = lazy(() => import("../three/Viewer"));

export class LoadError extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed
      ? <main className="page"><h1>3D</h1><p>The 3D model could not load. Check your connection and reload.</p></main>
      : this.props.children;
  }
}

export function Viewer3D() {
  return (
    <LoadError>
      <Suspense fallback={<main className="page"><h1>3D</h1><p>Loading 3D model...</p></main>}>
        <Viewer />
      </Suspense>
    </LoadError>
  );
}
