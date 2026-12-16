import { Component, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "./shared/theme/ThemeContext";
import App from "./App";

// A failed route import (for example, after a connection drops) should leave
// visitors with a usable way to retry or return to the main page.
class PageBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="missing">
        <h1>Page unavailable</h1>
        <p>Check your connection and try again.</p>
        <button className="primary action" onClick={() => location.reload()}>
          Reload page
        </button>
        <a href="/">Back to search</a>
      </main>
    );
  }
}

createRoot(document.getElementById("root")!).render(
  <ThemeProvider>
    <PageBoundary>
      <App />
    </PageBoundary>
  </ThemeProvider>,
);
