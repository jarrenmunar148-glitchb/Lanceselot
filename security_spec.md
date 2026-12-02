# Firestore Security Specification (`A Doll's House` Archive)

## 1. Data Invariants
1. Every document in `/archivePhotos/{slotId}` must have a `slotId` matching one of the 12 canonical stage slots (`hero-cover`, `conclusion-cover`, or the 10 character IDs) and matching the path parameter `{slotId}`.
2. `slotKind` must be one of `'hero'`, `'conclusion'`, or `'character'`, and must never mutate after creation.
3. `dataUrl` must be a valid image data URI (`jpeg|jpg|png|webp|gif|avif;base64,...`) strictly bounded to `<= 550000` bytes to prevent Denial-of-Wallet storage abuse and stay safely inside Firestore's 1 MiB limit.
4. `updatedByUid` must always equal `request.auth.uid`, and `request.auth.token.email_verified == true` is required for all writes.
5. `createdAt` must equal `request.time` on creation and remain immutable across updates; `updatedAt` must always equal `request.time`.
6. Non-admin users may only update or delete `/archivePhotos/{slotId}` documents they created (`existing().updatedByUid == request.auth.uid`). The bootstrapped admin (`jarrenmunar519@gmail.com` with verified email, or a UID in `/admins/{uid}`) can update or delete any archive photo slot.
7. `/users/{userId}` contains no sensitive PII (`email`, `phone`, `address`), and reads/writes are strictly limited to `isOwner(userId)` or `isAdmin()`. `/admins/{userId}` cannot be written from client SDKs.

## 2. The "Dirty Dozen" Attack Payloads (Must All Be Denied)
1. **Unauthenticated Create**: Anonymous caller tries to create `/archivePhotos/hero-cover`. -> `PERMISSION_DENIED`
2. **Unverified Email Write**: Signed-in user with `email_verified: false` tries to create `/archivePhotos/nora-helmer`. -> `PERMISSION_DENIED`
3. **Identity Spoofing**: User A sets `updatedByUid: "user-B"` on create. -> `PERMISSION_DENIED`
4. **Ghost / Shadow Field Injection**: Authenticated user includes `{ extraAdmin: true }` alongside valid fields. -> `PERMISSION_DENIED`
5. **Invalid Slot ID / ID Poisoning**: Caller writes to `/archivePhotos/../../evil` or `/archivePhotos/unknown-slot` or a 1.5KB ID string. -> `PERMISSION_DENIED`
6. **Non-Image / XSS Payload in `dataUrl`**: Caller submits `data:text/html;base64,...` or `javascript:alert(1)` in `dataUrl`. -> `PERMISSION_DENIED`
7. **Denial-of-Wallet Oversized `dataUrl`**: Caller submits a `dataUrl` exceeding `550000` characters. -> `PERMISSION_DENIED`
8. **Client Timestamp Forgery**: Caller submits `createdAt` or `updatedAt` as a client string or past timestamp instead of `request.time`. -> `PERMISSION_DENIED`
9. **Immutable Field Mutation**: Non-admin tries to mutate `slotId`, `slotKind`, `createdAt`, or `updatedByUid` during update. -> `PERMISSION_DENIED`
10. **Cross-Owner Overwrite / Delete**: Non-admin User B tries to update or delete User A's `/archivePhotos/nora-helmer` document. -> `PERMISSION_DENIED`
11. **User Profile Privilege Escalation**: Signed-in user injects `role: "admin"` or `isAdmin: true` into `/users/{uid}` or writes directly to `/admins/{uid}`. -> `PERMISSION_DENIED`
12. **Blanket User List Scraping**: Non-admin signed-in user attempts to list all `/users` documents without owning them. -> `PERMISSION_DENIED`
