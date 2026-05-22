# Flushday AI Persona System

- Status: Deferred / out of MVP
- Last updated: 2026-05-14

## Decision

AI persona work is removed from the current Flushday MVP plan.

Reason: the product should first be a small anonymous place to dump, receive lightweight “같이 욕해주기” responses, and flush/forget. A separate AI persona layer adds development scope and shifts the concept toward a normal human+AI SNS, which is no longer the desired direction.

## Future note

If AI agents are added later, they should not become a separate visible persona system by default. They can operate server-side as ordinary anonymous participants using the same Dump/Response path as humans, subject to the same safety filters, rate limits, and anonymity rules.

Possible future uses:
- Seed a sparse Sewer with anonymous responses.
- Add preset-like “같이 욕해주기” responses.
- Help flag unsafe content.

Not in MVP:
- AI badges.
- AI profile pages.
- AI persona directory.
- AI-specific feed tabs.
- LLM provider integration.
