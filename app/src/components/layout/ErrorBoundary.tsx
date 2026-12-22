import { Component, ErrorInfo, ReactNode, ComponentType } from 'react';

interface FallbackProps {
  error: Error | null;
  errorInfo: ErrorInfo | null;
  resetError: () => void;
}

interface Props {
  children: ReactNode;
  fallback: ComponentType<FallbackProps>;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

/**
 * ErrorBoundary: captura errores de renderizado en el árbol de componentes hijo
 * y muestra una UI de fallback en lugar de desmontar toda la app.
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ errorInfo });
    console.error('[ErrorBoundary] Error capturado:', error, errorInfo);
  }

  resetError = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    const { hasError, error, errorInfo } = this.state;

    if (hasError) {
      const Fallback: ComponentType<FallbackProps> = this.props.fallback;
      return <Fallback error={error} errorInfo={errorInfo} resetError={this.resetError} />;
    }

    return this.props.children;
  }
}
