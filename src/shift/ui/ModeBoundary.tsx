/**
 * K1 (Q3 e): a render crash inside a mode never leaves a blank page. The mode's screen is replaced by one line that says
 * where it went wrong and a Town button back to the map (the mode's save is left as it is). Around the map itself,
 * "Try again" draws it afresh. The error goes to the console for QA.
 */
import { Component, type ReactNode } from 'react';

interface Props { name: string; onHome?: () => void; children: ReactNode }
export class ModeBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError(): { failed: boolean } { return { failed: true }; }
  componentDidCatch(error: unknown): void { console.error(`[${this.props.name}]`, error); }
  render(): ReactNode {
    if (!this.state.failed) return this.props.children;
    const { name, onHome } = this.props;
    return <main className="sh-app" data-screen="crash" data-crash={name}>
      <header className="sh-top"><b>{name}</b></header>
      <p className="sh-line sh-note" role="alert">Something went wrong in {name}. Your progress is saved.</p>
      <footer className="sh-controls">{onHome
        ? <button type="button" className="sh-primary" data-modes autoFocus onClick={onHome}>Town</button>
        : <button type="button" className="sh-primary" autoFocus onClick={() => this.setState({ failed: false })}>Try again</button>}</footer>
    </main>;
  }
}
