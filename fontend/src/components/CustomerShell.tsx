import type { ReactNode } from "react";
import { Link } from "react-router-dom";

interface CustomerShellProps {
  active: "home" | "orders";
  activePendingCode?: string | null;
  children: ReactNode;
}

function CustomerShell({
  active,
  activePendingCode = null,
  children,
}: CustomerShellProps) {
  const isHome = active === "home";
  const isOrders = active === "orders";

  return (
    <div className="dossier-page">
      <a href="#main-content" className="dossier-skip-link">
        Skip to main content
      </a>

      <header className="dossier-header">
        <div className="dossier-container dossier-header-inner">
          <Link to="/" className="dossier-brand">
            <span className="dossier-brand-mark">
              <img
                src="/assets/images/logos/logo-new.svg"
                width={38}
                height={38}
                alt="JanjiLoka"
              />
            </span>
            <span className="dossier-brand-text">
              <span className="dossier-brand-name">JanjiLoka</span>
              <span className="dossier-brand-sub">Sistem Janji Temu Dokter</span>
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="dossier-desktop-nav"
          >
            <Link
              to="/"
              aria-current={isHome ? "page" : undefined}
              className="dossier-nav-link"
            >
              Directory
            </Link>
            <Link
              to="/customer/my-orders"
              aria-current={isOrders ? "page" : undefined}
              className="dossier-nav-link"
            >
              My Bookings
            </Link>
          </nav>

          <div className="dossier-header-right">
            {activePendingCode ? (
              <Link
                to={`/customer/checkout/${activePendingCode}`}
                className="dossier-btn dossier-btn--primary dossier-btn--sm dossier-mono"
              >
                Resume {activePendingCode}
              </Link>
            ) : (
              <span className="dossier-stamp dossier-stamp--dark">
                <span className="dossier-stamp-mark" aria-hidden="true" />
                Guest Booking · No Login
              </span>
            )}
          </div>
        </div>
      </header>

      <main id="main-content" className="dossier-main">
        {children}
      </main>

      <footer className="dossier-footer">
        <div className="dossier-container dossier-footer-inner">
          <div className="dossier-footer-meta">
            <span>JanjiLoka</span>
            <span aria-hidden="true">·</span>
            <span>Sistem Janji Temu Dokter</span>
            <span aria-hidden="true">·</span>
            <span>Asia/Jakarta</span>
          </div>
          <div className="dossier-footer-links">
            <Link to="/" className="dossier-footer-link">
              Directory
            </Link>
            <Link to="/customer/my-orders" className="dossier-footer-link">
              My Bookings
            </Link>
          </div>
        </div>
      </footer>

      <nav aria-label="Mobile navigation" className="dossier-mobile-nav">
        <Link
          to="/"
          aria-current={isHome ? "page" : undefined}
          className="dossier-mobile-link"
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M3 10.5L12 3L21 10.5V20C21 20.5523 20.5523 21 20 21H4C3.44772 21 3 20.5523 3 20V10.5Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M9 21V13H15V21"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </svg>
          <span>Directory</span>
        </Link>

        <Link
          to="/customer/my-orders"
          aria-current={isOrders ? "page" : undefined}
          className="dossier-mobile-link"
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M5 4H19C19.5523 4 20 4.44772 20 5V19C20 19.5523 19.5523 20 19 20H5C4.44772 20 4 19.5523 4 19V5C4 4.44772 4.44772 4 5 4Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M8 9H16M8 13H16M8 17H12"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          <span>My Bookings</span>
        </Link>
      </nav>
    </div>
  );
}

export default CustomerShell;
