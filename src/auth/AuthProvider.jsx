import { useEffect, useMemo, useState } from "react";
import { AuthContext } from "../hooks/useAuth";
import { currentUser, signIn, signOut } from "../api/auth";
import { entriesApi } from "../api/entriesApi";
import { inDemo, startDemo, endDemo, demoApi } from "../api/demo";

/** @typedef {{mode:string,user?:{_id:string,email:string},notice?:string,error?:string}} Session */
/** @type {Session} */
const guest = { mode: "guest" };
const demo = { mode: "demo" };
const checking = { mode: "checking" };
const channelName = "daily-work.auth";
function notifyTabs() {
  if (!window.BroadcastChannel) return;
  const channel = new BroadcastChannel(channelName);
  channel.postMessage("changed");
  channel.close();
}

export default function AuthProvider({ children }) {
  const [session, setSession] = useState(
    /** @returns {Session} */ () => (inDemo() ? demo : checking),
  );

  useEffect(() => {
    if (session.mode !== "checking") return;
    let active = true;
    currentUser()
      .then((user) => {
        if (active) setSession(user ? { mode: "account", user } : guest);
      })
      .catch(() => {
        if (active)
          setSession({
            ...guest,
            error:
              "We couldn’t check your session. Sign in again or try the demo.",
          });
      });
    return () => {
      active = false;
    };
  }, [session]);

  useEffect(() => {
    if (session.mode === "demo") return;
    const channel =
      window.BroadcastChannel && new BroadcastChannel(channelName);
    function refresh() {
      setSession({ mode: "checking" });
    }
    function restore(event) {
      if (event.persisted) refresh();
    }
    if (channel) channel.onmessage = refresh;
    window.addEventListener("pageshow", restore);
    return () => {
      channel?.close();
      window.removeEventListener("pageshow", restore);
    };
  }, [session.mode]);

  const journal = useMemo(() => {
    if (session.mode === "demo") return demoApi;
    if (session.mode === "account")
      return entriesApi(() => {
        // An old request must never sign out a newer workspace.
        setSession((current) =>
          current === session
            ? { ...guest, error: "Your session expired. Sign in again." }
            : current,
        );
      });
  }, [session]);

  async function authenticate(register, credentials) {
    const { user, error } = await signIn(register, credentials);
    if (error) return error;
    notifyTabs();
    setSession({
      mode: "account",
      user,
      notice: register ? "Account created" : "Signed in",
    });
  }
  function tryDemo() {
    startDemo();
    setSession(demo);
  }
  async function logout() {
    if (session.mode === "demo") {
      endDemo();
      setSession({ ...guest, notice: "Demo cleared" });
    } else {
      await signOut();
      notifyTabs();
      setSession({ ...guest, notice: "Signed out" });
    }
  }
  return (
    <AuthContext.Provider
      value={{ ...session, journal, authenticate, tryDemo, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
