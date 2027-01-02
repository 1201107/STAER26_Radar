import { Component, Suspense, type ReactNode } from "react";

// Shows a message while the 3D code is fetched; if it cannot be fetched (no
// network, or the application was updated meanwhile) the sheet stays on screen
export default class Load3D extends Component<
  { loading: string; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed)
      return <p className="note">The 3D view could not be loaded. Reload the page to try again.</p>;
    return <Suspense fallback={<p className="note">{this.props.loading}</p>}>{this.props.children}</Suspense>;
  }
}
