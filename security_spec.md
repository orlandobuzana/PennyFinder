# Security Specification for PennyFinder

## Data Invariants
1. A **User** profile must match its Firestore document ID (auth.uid).
2. A **Deal** must have a valid `reporterId` matching the creator, and coordinates must be valid numbers.
3. **Favorites** can only be created by the user who owns the parent profile.
4. **Ratings** are limited: one rating per user per deal.
5. **Forum Posts** and **Chat Messages** must have valid sender IDs.
6. **Chat Messages** can only be read by the sender or receiver.

## The Dirty Dozen Payloads (Targeting Rejection)

1. **Identity Spoofing**: Creating a User profile with a different `userId` in the document path.
2. **Privilege Escalation**: Attempting to set `isAdmin: true` on user profile creation.
3. **Shadow Update**: Adding a `verified: true` field to a `Deal` update by a non-admin.
4. **Resource Poisoning**: Submitting a `Deal` with a 1MB string in `description` or extremely large `lat/lng`.
5. **Relationship Break**: Submitting a `Deal` with a `reporterId` that doesn't match the current user.
6. **Double Rating**: Attempting to overwrite or add multiple ratings for the same deal by the same user.
7. **Pillaging**: Attempting a collection group query or global read on `/chats` without being a participant.
8. **Malicious Delete**: Trying to delete someone else's `Deal` or `ForumPost`.
9. **Spamming Chat**: Sending a message to a conversion the user is not part of.
10. **Notification Hijack**: Reading or marking as read notifications belonging to another `userId`.
11. **Future Dating**: Sending a `createdAt` timestamp that is in the future (not `request.time`).
12. **Null Bypass**: Sending partial `Deal` updates that remove required fields like `store` or `category`.

## Test Runner (Logic Check)
The tests will verify that all above payloads return `PERMISSION_DENIED`.

(Detailed test implementation omitted for brevity in spec, will align rules to block these.)
