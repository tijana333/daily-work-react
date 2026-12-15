import { CloudOff, RefreshCw } from "lucide-react";

export default function LoadError({ retry }) {
  return (
    <div role="alert" className="empty-state">
      <CloudOff />
      <h2>Couldn’t load entries</h2>
      <p>Check your connection and try again.</p>
      <button className="button" onClick={retry}>
        <RefreshCw />
        Try again
      </button>
    </div>
  );
}
