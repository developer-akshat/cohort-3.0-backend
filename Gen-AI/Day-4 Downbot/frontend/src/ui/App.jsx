import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { initializeSession } from "../state/authSlice.js";
import { ChatPage } from "./pages/ChatPage.jsx";
import { AuthPage } from "./pages/AuthPage.jsx";

export default function App() {
  const dispatch = useDispatch();
  const { user, initialized } = useSelector((state) => state.auth);
  const initializationStarted = useRef(false);

  useEffect(() => {
    if (initializationStarted.current) return;
    initializationStarted.current = true;
    dispatch(initializeSession());
  }, [dispatch]);

  if (!initialized) {
    return (
      <main className="grid min-h-screen place-items-center bg-canvas">
        <div className="flex items-center gap-3 text-sm text-muted" role="status">
          <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
          Getting your space ready
        </div>
      </main>
    );
  }

  return user ? <ChatPage /> : <AuthPage />;
}
