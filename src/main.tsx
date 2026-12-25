import { createRoot } from 'react-dom/client';
import { isPagesDevHost } from './utils/hostGuard';

const rootEl = document.getElementById('root')!;
const root = createRoot(rootEl);

function PagesDevNotFound() {
  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '24px',
        backgroundColor: '#ffffff',
        color: '#111111',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      }}
    >
      <h1
        style={{
          margin: 0,
          fontSize: '64px',
          fontWeight: 700,
          lineHeight: 1,
          letterSpacing: '-0.02em',
        }}
      >
        404
      </h1>
      <p
        style={{
          margin: '12px 0 0',
          fontSize: '16px',
          color: '#555555',
        }}
      >
        Not Found
      </p>
    </main>
  );
}

if (isPagesDevHost(window.location.hostname)) {
  document.title = '404 Not Found';
  root.render(<PagesDevNotFound />);
} else {
  Promise.all([import('./index.css'), import('./App.tsx')]).then(([, appModule]) => {
    const App = appModule.default;
    root.render(<App />);
  });
}
