import React, { lazy, Suspense } from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { HashRouter } from "react-router-dom";

// Separate chunk, so visitors never download the admin code or firebase/auth.
const Admin = lazy(() => import("./components/Admin.tsx"));
const isAdmin = window.location.pathname.replace(/\/$/, "") === "/admin";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <HashRouter future={{ v7_startTransition: true }}>
    <React.StrictMode>
      {isAdmin ? (
        <Suspense fallback={null}>
          <Admin />
        </Suspense>
      ) : (
        <App />
      )}
    </React.StrictMode>
  </HashRouter>
);
