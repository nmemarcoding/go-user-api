import { Component } from 'react';
import EmptyState from './EmptyState';

class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    if (!import.meta.env.PROD) {
      // Surface rendering failures during development without crashing the whole app.
      console.error('Route render failed', error);
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-background px-4 py-8">
          <div className="mx-auto flex min-h-[60vh] max-w-xl items-center">
            <EmptyState
              title="Something went wrong"
              message="We hit a problem rendering this page. Reload the app to try again."
              actionLabel="Reload app"
              onAction={this.handleReload}
            />
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default RouteErrorBoundary;
