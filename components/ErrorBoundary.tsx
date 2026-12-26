import { Component, type ReactNode } from 'react';
import { Button } from './Button';

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error) { console.error(error); }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="text-2xl font-bold">This page stopped working</h1>
        <p className="muted max-w-md">Reload to continue. Anything you had already posted or sent is safe.</p>
        <Button onClick={() => { location.hash = ''; location.reload(); }}>Reload</Button>
      </div>
    );
  }
}
