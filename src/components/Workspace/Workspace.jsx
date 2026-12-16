import Profile from "../../auth/Profile";
import { useAuth } from "../../hooks/useAuth";
import { useEffect, useState, useRef } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Sun,
  ChartColumn,
  NotebookText,
  Keyboard,
  CircleHelp,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
} from "lucide-react";
import Dialog from "../shared/Dialog";
import "./Workspace.css";

const pages = [
  { path: "/", label: "Today", icon: Sun },
  { path: "/overview", label: "Overview", icon: ChartColumn },
  { path: "/entries", label: "Entries", icon: NotebookText },
];

function Brand() {
  return (
    <div className="brand">
      <img width="32" height="32" src="/favicon.svg" alt="" />
      <span>Daily Work</span>
    </div>
  );
}

function Workspace({ children }) {
  const { notice, mode } = useAuth();
  const [showNotice, setShowNotice] = useState(Boolean(notice));
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setShowNotice(false), 2400);
    return () => clearTimeout(timer);
  }, [notice]);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const main = useRef(null);
  const [collapsed, setCollapsed] = useState(false);
  const [panel, setPanel] = useState(null);
  const toggleLabel = collapsed ? "Expand sidebar" : "Collapse sidebar";

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 961px)");
    function closeDrawer() {
      setPanel((open) => (open === "menu" ? null : open));
    }
    wide.addEventListener("change", closeDrawer);
    return () => wide.removeEventListener("change", closeDrawer);
  }, []);

  useEffect(() => {
    main.current.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    function navigateWithKeyboard(event) {
      if (
        !event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        document.querySelector("dialog[open]")
      )
        return;
      const page = pages.find((_, i) => event.code === "Digit" + (i + 1));
      if (page) {
        event.preventDefault();
        navigate(page.path);
      }
    }
    window.addEventListener("keydown", navigateWithKeyboard);
    return () => window.removeEventListener("keydown", navigateWithKeyboard);
  }, [navigate]);

  const menu = (
    <>
      <div className="sidebar-top">
        <Brand />
        <button
          className="icon-button sidebar-toggle"
          title={toggleLabel}
          aria-label={toggleLabel}
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
        </button>
      </div>
      <nav aria-label="Workspace">
        <div className="nav-label">Workspace</div>
        {pages.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            title={label}
            aria-label={label}
            onClick={() => setPanel(null)}
          >
            <Icon />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-tools">
        <button
          onClick={() => setPanel("shortcuts")}
          aria-label="Keyboard shortcuts"
          title="Keyboard shortcuts"
        >
          <Keyboard />
          <span>Keyboard shortcuts</span>
        </button>
        <button
          onClick={() => setPanel("help")}
          aria-label="Help &amp; tips"
          title="Help &amp; tips"
        >
          <CircleHelp />
          <span>Help &amp; tips</span>
        </button>
        <Profile />
      </div>
    </>
  );

  return (
    <div className={collapsed ? "workspace collapsed" : "workspace"}>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <aside className="sidebar">{menu}</aside>
      <header className="mobile-header">
        <Brand />
        {mode === "demo" && <span className="demo-label">Demo</span>}
        <button
          className="icon-button"
          onClick={() => setPanel("menu")}
          aria-expanded={panel === "menu"}
          aria-label="Open navigation"
        >
          <Menu />
        </button>
      </header>
      {panel === "menu" && (
        <Dialog drawer title="Navigation" onClose={() => setPanel(null)}>
          {menu}
        </Dialog>
      )}
      {panel === "shortcuts" && (
        <Dialog title="Keyboard shortcuts" onClose={() => setPanel(null)}>
          <h2>Keyboard shortcuts</h2>
          <dl className="shortcuts">
            {pages.map(({ label }, i) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  <kbd>Alt</kbd> <kbd>{i + 1}</kbd>
                </dd>
              </div>
            ))}
            <div>
              <dt>Save entry</dt>
              <dd>
                <kbd>Ctrl</kbd> or <kbd>⌘</kbd> + <kbd>Enter</kbd>
              </dd>
            </div>
            <div>
              <dt>Close dialog</dt>
              <dd>
                <kbd>Esc</kbd>
              </dd>
            </div>
          </dl>
        </Dialog>
      )}
      {panel === "help" && (
        <Dialog title="Help &amp; tips" onClose={() => setPanel(null)}>
          <h2>Help &amp; tips</h2>
          <div className="tips">
            <h3>Log one entry per day</h3>
            <p>
              Select a date on Today. If you’ve logged it before, your entry
              will open for editing. Hours can be entered in half-hour steps.
            </p>
            <h3>Rate your effort</h3>
            <p>
              Choose a level from 1 (Light) to 5 (Maximum). Darker days on your
              Overview calendar mean more intense work.
            </p>
            <h3>Revisit past work</h3>
            <p>
              Open Entries and choose All entries to find, edit or delete work
              from previous months.
            </p>
          </div>
        </Dialog>
      )}
      <main id="main" tabIndex={-1} ref={main}>
        {showNotice && (
          <div className="session-notice" role="status">
            {notice}
          </div>
        )}
        {children}
      </main>
    </div>
  );
}

export default Workspace;
