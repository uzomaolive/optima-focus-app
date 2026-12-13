# Spec: Time Capsule

## Objective

Let the user write a private letter to their future self and seal it for 7, 30, or 90 days. When the unlock date arrives, the letter can be opened and read in the Journal.

The feature is local-first and uses one small storage key. Locked letter contents are not rendered until the unlock date.

## Scope

In scope:

- A Time Capsule card in the Journal.
- Compose a letter with a title and message.
- Choose 7, 30, or 90 days.
- Sealed letters show the unlock date and remain closed.
- Ready letters can be opened.
- Opened letters remain readable.
- Delete a letter.
- Include letters in backups.
- Responsive card and panel.

Out of scope:

- Notifications when a letter unlocks.
- "Read this when..." categories.
- Attachments or photos.
- Sending letters by email.
- Accounts or sync.

## Data model

Key: `optima-time-capsules`

```ts
type TimeCapsule = {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  unlockAt: string;
  openedAt?: string;
};
```

Rules:

- Letters are stored as an array.
- Title is optional, capped at 80 characters.
- Message is required, capped at 4,000 characters.
- Unlock duration is 7, 30, or 90 days.
- A letter is ready when `unlockAt <= now`.
- Opening sets `openedAt`.
- The key is included in exports and validated on import.

## UI

### Journal card

Place the card in the Journal right column after the daily thought.

- Header: Time capsule.
- No letters: "Write a note to future you."
- Sealed letters: count and the next unlock date.
- Ready letters: count ready to open.
- A single Open capsule button.

### Panel

A modal in the Journal style.

- List view with a Write a letter button.
- Compose view with title, message, and 7/30/90 day choices.
- Sealed letters show a lock, title, created date, and unlock date.
- Locked message content is not rendered.
- Ready letters show an Open letter button.
- Opened letters show the message and opened date.
- Delete control per letter.
- Escape, close button, and backdrop close.
- Scrollable on small screens.

## Accessibility

- Fields have visible labels.
- Day choices use `aria-pressed`.
- Open and delete controls have accessible labels.
- Panel uses `role="dialog"` and `aria-modal`.
- No overflow at 320px, 390px, or 1280px.

## Commands

```bash
npm run dev
npx tsc --noEmit
npm run lint
NEXT_PUBLIC_BASE_PATH=/optima-focus-app npm run build
```

## Testing strategy

Headless browser:

1. Open the Journal and the Time Capsule panel.
2. Compose a letter for 7 days.
3. Confirm it is sealed and the message is absent from the DOM.
4. Reload and confirm the letter is still sealed.
5. Seed a ready letter and open it.
6. Confirm the message appears and `openedAt` persists after reload.
7. Delete a letter.
8. Export includes the capsule key.
9. No overflow, hydration errors, or runtime exceptions.

## Boundaries

- Always: keep locked messages out of the DOM, store locally, update README and spec, run the build and browser checks.
- Ask first: unlock notifications, attachments, categories, or syncing letters.
- Never: reveal sealed content early, add a backend, deploy unmerged work, add a reviewer who is not on the project.

## Success criteria

- [x] Letters can be composed with 7, 30, or 90 day delays.
- [x] Sealed letters hide their message and show the unlock date.
- [x] Ready letters open and stay readable.
- [x] Letters survive reload.
- [x] Delete removes a letter.
- [x] Backup includes the capsule key.
- [x] TypeScript and the static build pass, and lint does not increase.

## Next features

1. "Read this when..." letter categories.
2. Unlock notifications.
3. PWA and exports.
