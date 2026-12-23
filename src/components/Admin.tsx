import React, { useCallback, useEffect, useState } from "react";
import {
  browserSessionPersistence,
  getAuth,
  onAuthStateChanged,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  User,
} from "firebase/auth";
import { collection, doc, getDocsFromServer, runTransaction } from "firebase/firestore";
import { IconEye, IconEyeOff } from "@tabler/icons-react";
import { app, db } from "../utils/firebase";
import { ProjectItem } from "../data/projectsData";
import { TECH_ICON_MAP } from "../data/techIcons";

// The key is this account's password. Access is enforced by Firestore rules, not by this page.
const ADMIN_EMAIL = "admin@portfolio.local";
const auth = getAuth(app);

const EMPTY = { id: "", title: "", description: "", uri: "", cover: "", tech: "" };

const FIELD = "w-full rounded-lg border border-white/15 bg-[#181818] px-3 py-2 text-sm text-[#F4F4F4]";
const BUTTON = "rounded-full px-4 py-2 text-sm font-bold disabled:opacity-60";
const PRIMARY = `${BUTTON} bg-[#B9F12F] text-[#101010]`;
const SECONDARY = `${BUTTON} border border-white/20`;

// Keyed by src at the call site, so a corrected link gets a fresh attempt.
const CoverPreview: React.FC<{ src: string }> = ({ src }) => {
  const [failed, setFailed] = useState(false);
  if (failed) return <p className="text-xs text-red-400">No image found at this link.</p>;
  return (
    <img
      // Same as the project cards: Google Drive rejects requests that send a referrer
      referrerPolicy="no-referrer"
      src={src}
      alt="Cover preview"
      className="aspect-[16/10] w-full max-w-sm rounded-lg border border-white/15 object-cover object-top"
      onError={() => setFailed(true)}
    />
  );
};

const Admin: React.FC = () => {
  const [user, setUser] = useState<User | null>();
  const [key, setKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [draft, setDraft] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = useCallback(async (task: () => Promise<void>, failure: string) => {
    setBusy(true);
    setError("");
    try {
      await task();
    } catch (err) {
      console.error(err);
      setError(failure);
    } finally {
      setBusy(false);
    }
  }, []);

  const load = useCallback(async () => {
    const snapshot = await getDocsFromServer(collection(db, "MyProjects"));
    setProjects(
      snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: data.title || "",
          description: data.description || "",
          uri: data.uri || "",
          cover: data.cover || "",
          tech: Array.isArray(data.tech) ? data.tech : [],
        };
      })
    );
  }, []);

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  useEffect(() => {
    if (user) run(load, "Could not load projects.");
  }, [user, run, load]);

  const unlock = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      await setPersistence(auth, browserSessionPersistence);
      await signInWithEmailAndPassword(auth, ADMIN_EMAIL, key);
      setKey("");
      setShowKey(false);
    }, "Could not unlock. Check the key and your connection.");
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      title: draft.title.trim(),
      description: draft.description.trim(),
      uri: draft.uri.trim(),
      cover: draft.cover.trim(),
      tech: draft.tech.split(",").map((t) => t.trim()).filter(Boolean),
    };
    if (!data.title || !data.description || !data.uri || !data.cover || data.tech.length === 0) {
      setError("Fill in every field.");
      return;
    }
    run(async () => {
      // Transactions fail when offline; plain writes queue and never settle.
      const ref = draft.id ? doc(db, "MyProjects", draft.id) : doc(collection(db, "MyProjects"));
      await runTransaction(db, async (tx) => {
        if (draft.id) tx.update(ref, data);
        else tx.set(ref, data);
      });
      // Cleared before reloading, so a failed reload cannot lead to a duplicate save.
      setDraft(EMPTY);
      await load();
    }, "Could not save or refresh. Check the list before saving again.");
  };

  const remove = (project: ProjectItem) => {
    if (!window.confirm(`Delete "${project.title}"? This cannot be undone.`)) return;
    run(async () => {
      await runTransaction(db, async (tx) => {
        tx.delete(doc(db, "MyProjects", project.id));
      });
      setDraft((d) => (d.id === project.id ? EMPTY : d));
      await load();
    }, "Could not delete or refresh. Reload the page to check.");
  };

  const field = (name: "title" | "uri" | "cover" | "tech", label: string, type = "text") => (
    <label className="block space-y-1 text-sm">
      <span>{label}</span>
      <input
        className={FIELD}
        type={type}
        required
        value={draft[name]}
        onChange={(e) => setDraft({ ...draft, [name]: e.target.value })}
      />
    </label>
  );

  const alert = error && (
    <p role="alert" className="text-sm text-red-400">
      {error}
    </p>
  );

  return (
    <main className="min-h-screen bg-[#101010] px-4 py-12 text-[#F4F4F4]">
      <div className="mx-auto max-w-2xl space-y-8">
        <h1 className="text-2xl font-extrabold">Project admin</h1>

        {user === undefined ? (
          <p>Loading...</p>
        ) : !user ? (
          <form onSubmit={unlock} className="space-y-4">
            <div className="space-y-1 text-sm">
              <label htmlFor="key">Key</label>
              <div className="relative">
                <input
                  id="key"
                  className={`${FIELD} pr-11`}
                  type={showKey ? "text" : "password"}
                  autoComplete="current-password"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-[#F4F4F4]/70 hover:text-[#F4F4F4]"
                  aria-label={showKey ? "Hide key" : "Show key"}
                  onClick={() => setShowKey(!showKey)}
                >
                  {showKey ? <IconEyeOff size={18} /> : <IconEye size={18} />}
                </button>
              </div>
            </div>
            {alert}
            <button type="submit" className={PRIMARY} disabled={busy}>
              {busy ? "Unlocking..." : "Unlock"}
            </button>
          </form>
        ) : (
          <>
            <button type="button" className={SECONDARY} onClick={() => signOut(auth)}>
              Sign out
            </button>

            <form onSubmit={save}>
              <fieldset disabled={busy} className="space-y-4">
                <legend className="mb-4 font-bold">{draft.id ? "Edit project" : "Add project"}</legend>
                {field("title", "Title")}
                <label className="block space-y-1 text-sm">
                  <span>Description</span>
                  <textarea
                    className={FIELD}
                    rows={4}
                    required
                    value={draft.description}
                    onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  />
                </label>
                {field("uri", "Project link (uri)", "url")}
                {field("cover", "Cover image link")}
                {draft.cover.trim() && <CoverPreview key={draft.cover.trim()} src={draft.cover.trim()} />}
                {field("tech", "Tech (comma-separated)")}
                <p className="text-xs text-[#F4F4F4]/60">
                  These show an icon: {Object.keys(TECH_ICON_MAP).join(", ")}
                </p>
                {alert}
                <div className="flex gap-3">
                  <button type="submit" className={PRIMARY}>
                    {busy ? "Working..." : draft.id ? "Save changes" : "Add project"}
                  </button>
                  {draft.id && (
                    <button type="button" className={SECONDARY} onClick={() => setDraft(EMPTY)}>
                      Cancel
                    </button>
                  )}
                </div>
              </fieldset>
            </form>

            <ul className="divide-y divide-white/10">
              {projects.map((project) => (
                <li key={project.id} className="flex items-center justify-between gap-4 py-3">
                  <span className="min-w-0 truncate">{project.title || "(untitled)"}</span>
                  <span className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      className={SECONDARY}
                      disabled={busy}
                      aria-label={`Edit ${project.title}`}
                      onClick={() => {
                        setDraft({ ...project, tech: project.tech.join(", ") });
                        setError("");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className={SECONDARY}
                      disabled={busy}
                      aria-label={`Delete ${project.title}`}
                      onClick={() => remove(project)}
                    >
                      Delete
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </main>
  );
};

export default Admin;
