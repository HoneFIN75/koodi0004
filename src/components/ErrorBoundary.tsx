import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

// A dynamic import fails like this when a deployment has replaced the
// hashed chunk files that an already open page still refers to.
export function isChunkLoadError(error: unknown): boolean {
  return error instanceof Error
    && /dynamically imported module|Importing a module script failed|error loading dynamically imported module|Failed to fetch dynamically/i.test(error.message);
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return { error: error instanceof Error ? error : new Error(String(error)) };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Sovelluksen näkymä kaatui', error, info.componentStack);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    const outdated = isChunkLoadError(error);
    return (
      <main className="app-error">
        <div className="error-banner" role="alert">
          <AlertCircle size={20} />
          <div>
            <strong>{outdated ? 'Sovellus on päivitetty' : 'Näkymää ei voitu näyttää'}</strong>
            <span>
              {outdated
                ? 'Sivulla on käytössä vanha versio. Lataa sivu uudelleen, niin uusin versio otetaan käyttöön.'
                : 'Odottamaton virhe esti näkymän näyttämisen. Lataa sivu uudelleen. Jos virhe toistuu, ilmoita siitä ylläpitäjälle.'}
            </span>
            <button type="button" className="clear-filters" onClick={() => window.location.reload()}>Lataa sivu uudelleen</button>
          </div>
        </div>
      </main>
    );
  }
}
