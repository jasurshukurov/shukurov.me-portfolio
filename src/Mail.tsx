import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  FiArchive,
  FiArrowLeft,
  FiCopy,
  FiEdit2,
  FiExternalLink,
  FiFileText,
  FiInbox,
  FiMail,
  FiSearch,
  FiSend,
  FiStar,
  FiTrash2,
  FiX,
} from "react-icons/fi";
import { flightKey } from "./features/play/flight";
import {
  changeDraft,
  isReceipt,
  load,
  newDraftId,
  storageKey,
  write,
  type Draft,
  type Editing,
  type Folder,
  type Message,
} from "./features/mail/box";
import { mailAt, mailFolders, mailUrl, type MailFolder, profile } from "./directory";
import "./mail.css";
const folders = {
  Inbox: FiInbox,
  Starred: FiStar,
  Drafts: FiFileText,
  Sent: FiSend,
  Archive: FiArchive,
  Trash: FiTrash2,
};
type View = MailFolder;
function openReceipt(messages: Message[]) {
  return new URLSearchParams(location.search).get("postcard") === "flight"
    ? messages.find((m) => isReceipt(m.id))?.id
    : undefined;
}
function Editor({
  initial,
  onFinish,
}: {
  initial: Draft;
  onFinish: (draft: Draft | null, discarded?: Draft) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState(initial.title);
  const [body, setBody] = useState(initial.body);
  const [status, setStatus] = useState("");
  const params = new URLSearchParams({ subject: title, body }).toString().replace(/\+/g, "%20");
  const empty = !title.trim() && !body.trim();
  function save() {
    // Clearing an existing draft and closing should never silently delete it.
    if (empty && (initial.title || initial.body)) {
      setStatus("Use Discard draft to remove this draft, or enter a subject or message.");
      return;
    }
    onFinish(empty ? null : { id: initial.id, contact: initial.contact, title, body });
  }

  useLayoutEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    modal.querySelector("input")?.focus();
    return () => modal.close();
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText([title, body].filter(Boolean).join("\n\n"));
      setStatus("Draft copied.");
    } catch {
      setStatus("Clipboard unavailable. Select the text and copy it manually.");
    }
  }

  return (
    <dialog
      className="mail-editor"
      ref={dialog}
      aria-labelledby="mail-editor-title"
      onCancel={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <div className="mail-editor-heading">
        <h2 id="mail-editor-title">New message</h2>
        <button aria-label="Save draft and close" title="Save draft and close" onClick={save}>
          <FiX />
        </button>
      </div>
      <div className="mail-fields">
        <p>
          {initial.contact
            ? "To Jasur • " + profile.email
            : "Fictional reply • Choose a recipient in your mail app."}
          <br />
          Closing saves a draft in this browser. Review and send in your own mail app.
        </p>
        <input
          aria-label="Subject"
          placeholder="Subject"
          value={title}
          maxLength={150}
          onChange={(e) => {
            setTitle(e.target.value);
            setStatus("");
          }}
        />
        <textarea
          aria-label="Message"
          placeholder="Write a message"
          value={body}
          maxLength={4000}
          onChange={(e) => {
            setBody(e.target.value);
            setStatus("");
          }}
        />
        <span role="status">{status}</span>
      </div>
      <div className="mail-tools">
        <button className="mail-save" onClick={save} disabled={empty}>
          Save draft
        </button>
        <button
          className="mail-copy"
          aria-label="Copy draft"
          title="Copy draft"
          onClick={copy}
          disabled={empty}
        >
          <FiCopy />
          <span>Copy draft</span>
        </button>
        <a href={"mailto:" + (initial.contact ? profile.email : "") + "?" + params}>
          <FiExternalLink />
          Open mail app
        </a>
        <button
          aria-label="Discard draft"
          title="Discard draft"
          className="mail-discard"
          onClick={() => onFinish(null, empty ? initial : { ...initial, title, body })}
        >
          <FiTrash2 />
        </button>
      </div>
    </dialog>
  );
}

export default function Mail() {
  const [box, setBox] = useState(load);
  const [temporary, setTemporary] = useState(false);
  const [view, setView] = useState<View>(() => mailAt(location.pathname));
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string | undefined>(() => openReceipt(box.messages));
  const [draft, setDraft] = useState<Editing>();
  const [notice, setNotice] = useState("");
  const [discarded, setDiscarded] = useState<Draft>();
  const search = useRef<HTMLInputElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const { messages, drafts } = box;
  const detail = messages.find((m) => m.id === active);
  const terms = query.toLowerCase().trim().split(/\s+/);
  const matches = (text: string) => terms.every((term) => text.toLowerCase().includes(term));
  const visible = messages.filter(
    (m) =>
      (view === "Starred" ? m.starred && m.folder !== "Trash" : m.folder === view) &&
      matches([m.name, m.title, m.body].join(" ")),
  );
  const visibleDrafts = drafts.filter((d) => matches(d.title + " " + d.body));
  const count = view === "Drafts" ? visibleDrafts.length : visible.length;
  const unread = messages.filter((m) => !m.read && m.folder === "Inbox").length;

  // Apply one change to the latest version, even when another tab was open first.
  function persist(edit: (latest: typeof box) => typeof box) {
    const next = edit(temporary ? box : load());
    setBox(next);
    if (temporary) return;
    try {
      write(next);
    } catch {
      setTemporary(true);
    }
  }
  function update(id: string, changes: Partial<Message>) {
    persist((latest) => ({
      ...latest,
      messages: latest.messages.map((m) => (m.id === id ? { ...m, ...changes } : m)),
    }));
  }
  function clearDetail() {
    const url = new URL(location.href);
    if (url.searchParams.has("postcard")) {
      url.searchParams.delete("postcard");
      history.replaceState(history.state, "", url);
    }
    setActive(undefined);
  }
  function closeDetail() {
    clearDetail();
    requestAnimationFrame(() => (document.getElementById("mail-" + active) ?? search.current)?.focus());
  }
  useEffect(() => {
    if (detail && isReceipt(detail.id) && !detail.read) {
      update(detail.id, { read: true });
    }
  }, [detail?.id, detail?.read]);
  useEffect(() => {
    if (temporary) return;
    function refresh(event: StorageEvent | PageTransitionEvent) {
      if ("key" in event && event.key && event.key !== storageKey && event.key !== flightKey) return;
      const latest = load();
      setBox(latest);
      if (isReceipt(active) && !latest.messages.some((m) => m.id === active)) clearDetail();
    }
    window.addEventListener("storage", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, [temporary, active]);
  function move(folder: Folder) {
    if (!detail) return;
    update(detail.id, { folder });
    setNotice("Moved to " + folder + ".");
    closeDetail();
  }
  useEffect(() => {
    const sync = () => {
      setView(mailAt(location.pathname));
      setActive(openReceipt(load().messages));
      setNotice("");
      setQuery("");
    };
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  function changeView(next: View) {
    clearDetail();
    if (mailUrl(next) !== location.pathname) history.pushState(null, "", mailUrl(next));
    setView(next);
    setNotice("");
    setQuery("");
  }
  function compose(title = "") {
    setDraft({ initial: { id: newDraftId(), contact: !title, title, body: "" }, existing: false });
    setNotice("");
  }
  function finish(saved: Draft | null, removed?: Draft) {
    setDiscarded(removed && (removed.title || removed.body) ? removed : undefined);
    setNotice("");
    if (draft && (saved || removed))
      persist((latest) => {
        const change = changeDraft(latest.drafts, draft, saved);
        setNotice(change.notice);
        return { ...latest, drafts: change.drafts };
      });
    setDraft(undefined);
  }
  function star(m: Message) {
    return (
      <button
        className="mail-star"
        aria-pressed={m.starred}
        aria-label={"Star " + m.title}
        title={m.starred ? "Unstar message" : "Star message"}
        onClick={() => update(m.id, { starred: !m.starred })}
      >
        <FiStar aria-hidden="true" />
      </button>
    );
  }

  return (
    <section aria-labelledby="mail-title" className="mail-app">
      <h1 id="mail-title">
        <svg width="36" height="29" viewBox="0 0 36 29" aria-hidden="true">
          <path fill="#4285f4" d="M0 5h7v23H3q-3 0-3-3Z" />
          <path fill="#34a853" d="M29 5h7v20q0 3-3 3h-4Z" />
          <path fill="#ea4335" d="M0 5Q0-2 7 2l11 8 11-8q7-4 7 3v5L18 19 0 7Z" />
          <path fill="#fbbc04" d="M29 2q7-4 7 3v3l-7 5Z" />
          <path fill="#c5221f" d="M0 5Q0-2 7 2v11L0 8Z" />
        </svg>
        <span>Definitely Not Gmail</span>
      </h1>
      <div className="mail-search" role="search">
        <FiSearch aria-hidden="true" />
        <input
          type="search"
          ref={search}
          aria-label={"Search " + view}
          placeholder={"Search " + view}
          value={query}
          onChange={(e) => {
            clearDetail();
            setQuery(e.target.value);
            setNotice("");
          }}
        />
        {query && (
          <button
            aria-label="Clear search"
            onClick={() => {
              setQuery("");
              search.current?.focus();
            }}
          >
            <FiX />
          </button>
        )}
      </div>
      <aside className="mail-sidebar">
        <button className="mail-compose" onClick={() => compose()}>
          <FiEdit2 />
          Compose
        </button>
        <nav className="mail-nav" aria-label="Mail folders">
          {mailFolders.map((name) => {
            const Icon = folders[name];
            const badge = name === "Inbox" ? unread : name === "Drafts" ? drafts.length : 0;
            return (
              <button key={name} aria-pressed={name === view} onClick={() => changeView(name)}>
                <Icon aria-hidden="true" /> {name} {badge > 0 && <span>{badge}</span>}
              </button>
            );
          })}
        </nav>
        <p className="mail-demo" role="status">
          {notice && <strong>{notice} </strong>}
          {notice === "Draft discarded." && discarded && (
            <button
              className="undo-discard"
              onClick={() => {
                setDraft({ initial: { ...discarded, id: newDraftId() }, existing: false });
                setNotice("");
                setDiscarded(undefined);
              }}
            >
              Undo
            </button>
          )}
          Fictional inbox. Compose opens a draft for Jasur.{" "}
          {temporary
            ? "Storage is unavailable. Changes will reset when you leave Mail."
            : "Changes stay in this browser."}
        </p>
      </aside>
      <div className="mail-panel">
        {detail ? (
          <article
            className="mail-detail"
            onKeyDown={(e) => {
              if (e.key === "Escape") closeDetail();
            }}
          >
            <div className="mail-tools">
              <button className="mail-back" ref={back} aria-label={"Back to " + view} onClick={closeDetail}>
                <FiArrowLeft />
              </button>
              {detail.folder === "Inbox" ? (
                <button className="mail-archive" onClick={() => move("Archive")}>
                  <FiArchive />
                  Archive
                </button>
              ) : (
                <button className="mail-restore" onClick={() => move("Inbox")}>
                  <FiInbox />
                  Move to Inbox
                </button>
              )}
              {detail.folder !== "Trash" && (
                <button className="mail-trash" onClick={() => move("Trash")}>
                  <FiTrash2 />
                  Trash
                </button>
              )}
            </div>
            <h2>{detail.title}</h2>
            <div className="mail-sender">
              <span
                className={"mail-avatar" + (isReceipt(detail.id) ? " airmail-stamp" : "")}
                aria-hidden="true"
              >
                {isReceipt(detail.id) ? <FiSend /> : detail.name[0]}
              </span>
              <strong>{detail.name}</strong>
              <small>{detail.date}</small>
              {star(detail)}
            </div>
            <p>{detail.body}</p>
            {isReceipt(detail.id) && (
              <div className="mail-route-links">
                <a href="/?egg=1998">Open the old envelope ↗</a>
                <a href="/?egg=flight">Fly again ↗</a>
              </div>
            )}
            <button className="mail-reply" onClick={() => compose("Re: " + detail.title)}>
              <FiEdit2 />
              Draft a reply
            </button>
          </article>
        ) : (
          <>
            <div className="mail-heading">
              <h2>{view}</h2>
              <span role="status">
                {count} {view === "Drafts" ? "draft" : "message"}
                {count === 1 ? "" : "s"}
              </span>
            </div>
            {!count && (
              <div className="mail-empty">
                <FiMail />
                <p>
                  {view === "Sent"
                    ? "Sent messages stay in your own mail app."
                    : query
                      ? "No matches in " + view
                      : view + " is empty"}
                </p>
                {query && (
                  <button
                    onClick={() => {
                      setQuery("");
                      search.current?.focus();
                    }}
                  >
                    Clear search
                  </button>
                )}
              </div>
            )}
            {view === "Drafts"
              ? visibleDrafts.map((d) => (
                  <div className="mail-row" key={d.id}>
                    <FiFileText className="mail-file" aria-hidden="true" />
                    <button className="mail-open" onClick={() => setDraft({ initial: d, existing: true })}>
                      <span className="mail-name">Draft</span>
                      <span className="mail-preview">
                        {d.title || "(No subject)"} <span> — {d.body}</span>
                      </span>
                    </button>
                  </div>
                ))
              : visible.map((m) => (
                  <div className="mail-row" key={m.id} data-unread={!m.read}>
                    {star(m)}
                    <button
                      className="mail-open"
                      id={"mail-" + m.id}
                      onClick={() => {
                        setActive(m.id);
                        setNotice("");
                        update(m.id, { read: true });
                        requestAnimationFrame(() => back.current?.focus());
                      }}
                    >
                      <span className="mail-name">{m.name}</span>
                      <span className="mail-preview">
                        {m.title} <span> — {m.body}</span>
                      </span>
                      <span className="mail-date">{m.date}</span>
                    </button>
                  </div>
                ))}
          </>
        )}
      </div>
      {draft && <Editor initial={draft.initial} onFinish={finish} />}
    </section>
  );
}
