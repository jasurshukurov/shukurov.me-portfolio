import { expect, test } from "vitest";
import { changeDraft, mailbox, type Draft } from "./box";

const draft: Draft = { id: "a", contact: true, title: "Sample", body: "Original" };
const editor = { initial: draft, existing: true };
const other = { ...draft, id: "b", body: "Second draft" };

test("a draft change or discard leaves drafts from other tabs untouched", () => {
  const saved = { ...draft, body: "Revised" };
  expect(changeDraft([other, draft], editor, saved).drafts).toEqual([saved, other]);
  expect(changeDraft([other, draft], editor, null).drafts).toEqual([other]);
});

test("closing a stale editor never resurrects a discarded draft or erases edits", () => {
  const edited = { ...draft, body: "Another tab changed this" };
  expect(changeDraft([], editor, draft).drafts).toEqual([]);
  expect(changeDraft([edited], editor, null).drafts).toEqual([edited]);
  expect(changeDraft([edited], editor, draft).drafts).toEqual([edited]);
  const both = changeDraft([edited], editor, { ...draft, body: "New work" }).drafts;
  expect(both).toHaveLength(2);
  expect(both[0].id).not.toBe(edited.id);
  expect(both[1]).toEqual(edited);
});

test("a new run with an identical score delivers a fresh unread letter", () => {
  const receipt = { day: "2026-12-16", number: 1, score: 10, best: 10 };
  const previous = mailbox({}, receipt);
  previous.messages[0].folder = "Trash";
  previous.messages[0].read = true;
  previous.messages[1].starred = true;
  expect(mailbox(previous, receipt).messages[0].folder).toBe("Trash");
  const next = mailbox(previous, { ...receipt, number: 2 });
  expect(next.messages[0]).toMatchObject({ read: false, starred: false, folder: "Inbox" });
  expect(next.messages[1].starred).toBe(true);
  expect(next.messages).toHaveLength(previous.messages.length);
});
