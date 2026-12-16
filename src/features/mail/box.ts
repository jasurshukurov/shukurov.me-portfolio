import { samples } from "../../data/mail";
import { dateKey, deliveries, readReceipt, type Receipt } from "../play/flight";

export const storageKey = "portfolio.mail.v1";
export type Draft = { contact?: boolean; id: string; title: string; body: string };
export type Editing = { initial: Draft; existing: boolean };
export type Folder = "Inbox" | "Archive" | "Trash";
type State = { id: string; folder: Folder; read: boolean; starred: boolean };
export type Message = (typeof samples)[number] & State;
export const isReceipt = (id?: string) => id?.startsWith("airmail-") ?? false;

export function mailbox(stored: { drafts?: Draft[]; messages?: State[] }, receipt?: Receipt) {
  const drafts = Array.isArray(stored.drafts)
    ? stored.drafts.filter(
        (d) => d && typeof d.id === "string" && typeof d.title === "string" && typeof d.body === "string",
      )
    : [];
  const messages: Message[] = samples.map((sample, i) => ({
    ...sample,
    read: i > 5,
    starred: sample.id === "future" || sample.id === "plant",
    folder: "Inbox",
  }));
  if (receipt)
    messages.unshift({
      id: "airmail-" + receipt.day + "-" + receipt.number,
      name: "Bay Air Mail",
      title: "Your flight receipt · " + receipt.score + " of " + deliveries + " letters",
      date: receipt.day === dateKey() ? "Today" : receipt.day,
      body:
        "The plane is back in the hangar. The crew counted " +
        receipt.score +
        " letters from your last flight over the bay. Your best run that day caught " +
        receipt.best +
        " of " +
        deliveries +
        ".\n\nWe found an old envelope under the seat. It’s postmarked 1998. Try typing that year into the home search box.\n\nUntil the next flight,\nThe night shift",
      folder: "Inbox",
      read: false,
      starred: false,
    });
  for (const m of messages) {
    const state = Array.isArray(stored.messages) ? stored.messages.find((s) => s?.id === m.id) : undefined;
    if (!state) continue;
    m.read = !!state.read;
    m.starred = !!state.starred;
    if (state.folder === "Archive" || state.folder === "Trash") m.folder = state.folder;
  }
  return { messages, drafts };
}

export function load() {
  try {
    return mailbox(JSON.parse(localStorage.getItem(storageKey) || "{}") || {}, readReceipt());
  } catch {
    return mailbox({}, readReceipt());
  }
}

export function write(box: ReturnType<typeof load>) {
  const messages = box.messages.map(({ id, folder, read, starred }) => ({ id, folder, read, starred }));
  localStorage.setItem(storageKey, JSON.stringify({ drafts: box.drafts, messages }));
}

export const newDraftId = () => "draft-" + (globalThis.crypto?.randomUUID?.() ?? Date.now());
function sameDraft(a: Draft | undefined, b: Draft) {
  return a?.title === b.title && a.body === b.body && a.contact === b.contact;
}

// A second tab may have edited or discarded this very draft while the editor was open.
export function changeDraft(drafts: Draft[], { initial, existing }: Editing, saved: Draft | null) {
  const current = drafts.find((d) => d.id === initial.id);
  const conflict = existing && !sameDraft(current, initial);
  if (conflict && (!saved || sameDraft(saved, initial) || sameDraft(current, saved))) {
    return { drafts, notice: "Draft changed in another tab. Kept the latest version." };
  }
  if (!saved) return { drafts: drafts.filter((d) => d.id !== initial.id), notice: "Draft discarded." };
  if (conflict)
    return {
      drafts: [{ ...saved, id: newDraftId() }, ...drafts],
      notice: "Draft changed in another tab. Saved your edits as a new draft.",
    };
  return { drafts: [saved, ...drafts.filter((d) => d.id !== saved.id)], notice: "Saved to Drafts." };
}
