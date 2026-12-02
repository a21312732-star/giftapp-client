import React from "react";

interface State {
  hasError: boolean;
}

/**
 * Keeps a render error inside one screen instead of blanking the whole app.
 */
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  state: State = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error("Render error:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
            alignItems: "center",
            justifyContent: "center",
            padding: "2rem",
            textAlign: "center",
            background: "#170508",
            color: "#FFF5F5",
            fontFamily: "Inter, system-ui, sans-serif",
          }}
        >
          <strong style={{ fontSize: "1.05rem" }}>Что-то пошло не так</strong>
          <span style={{ fontSize: "0.9rem", color: "#C9A0A6" }}>
            Экран не загрузился. Попробуй открыть заново.
          </span>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false });
              window.location.reload();
            }}
            style={{
              padding: "0.7rem 1.2rem",
              borderRadius: "0.6rem",
              background: "#C8102E",
              color: "#FFFFFF",
              fontWeight: 700,
              border: "none",
            }}
          >
            Перезагрузить
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
