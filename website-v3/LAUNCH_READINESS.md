# Adventure Horizons — commercial launch readiness
**Revision 1.0, 01.01.2027** | Website V3, post-second-pass audit

## 1. Current state

The publicly shareable site is a design/functional prototype, not a transactional platform. EN/ES/RU navigation and all 15 page templates are available. No booking, payment, email delivery, authenticated owner portal or external operator transmission is implemented. Use fictitious data in testing.

## 2. Launch gates in order
| Gate | Deliverable | Acceptance criterion |
|---|---|---|
| P0 — operating model | Verify selling entity, contracting role per service, registration/permissions, responsibility, insurance, tax and commercial terms with qualified advisors. | Written approval for each service; unready services stay explicitly planned. |
| P0 — privacy and security | Agree site notices, consent, data minimisation and retention; separate request storage, access controls, protected crew-list invitations and provider agreements. | No unnecessary data transmitted; permissions tested; security/privacy review signed off. |
| P0 — charter operations | NauSYS account/API access, commercial contract, inventory rules, operator confirmations, payment and booking workflow. | A complete test booking and cancellation/reconciliation against sandbox or agreed test operator, no actual money. |
| P0 — request processing | Secure backend, contact validation, spam controls, reference ID, operational queue, delivery and retry monitoring. | Test enquiry reliably reaches assigned operator; acknowledgement distinguishes receipt vs confirmed booking. |
| P1 — analytics | Confirm EU project, agreed consent and privacy configuration; use only approved event names and allowlisted non-personal properties. | No traffic before opt-in; verified first real manual pageview; test sessions excluded; no form values or crew data. |
| P1 — SEO launch | Confirm canonical production domain, server-rendered or prerendered language URLs, redirects from preview query routes, localized metadata, canonical + reciprocal hreflang, sitemap and robots verification. | Three language pages deliver correct HTML metadata without JS; all reciprocal mappings and sitemap validated; remove noindex only at agreed public commercial launch. |
| P1 — mobile & accessibility | Test touch interactions, keyboard, screen reader, iOS Safari and Android Chrome on device; validate dense tools, tables, printing and file export. | No unintended horizontal page overflow; controls remain reachable; all critical workflows tested. |
| P1 — content | Review source links, dates, translations and licensing. Publish approved commercial pricing, disclaimers, actual case studies and article translations. | Owner approves EN/ES/RU content; planned school, tours and refits correctly distinguished from operating offers. |
| P2 — growth | YouTube campaign links, analytics funnels, SEO content schedule, lead qualification and CRM follow-up. | Marketing attribution tested without collecting personal details into analytics. |
| P2 — accounts | Yacht Digital Passport, document storage, authenticated owner workspace; scope and security review. | Separate secure backend; prototype local entries not treated as actual records. |

## 3. Analytics design — not active
PostHog project observed 01.01.2027: Default project, EU ingestion host, IP anonymization enabled, no event received (ingested_event=false). Website source has no PostHog SDK. Do not equate plugin connection with site analytics. Do not put project access credentials in the repository; client config to be wired after consent and scope approval.

Proposed measurement (event names, not installed):
| Event | When | Allowed dimensions |
|---|---|---|
| $pageview | Once per actual page visit after opt-in | page_id, language, sanitized campaign/referrer category |
| section_opened | Explicit click to a key service | section_id, language |
| charter_search_prepared | Successful local search/preparation | sailing area code, yacht type category, skipper mode, language |
| enquiry_prepared | Local preview only, not a lead | service, language |
| enquiry_submitted | Backend accepted actual enquiry in future production | service, language; no customer identifier |
| tool_exported | Confirmed export initiated | tool_id, format, language |
| media_opened | Video player or original article deliberately opened | publication_id, format, language |
| booking_confirmed | Future backend confirms booking | region/category only; no booking ID, price detail or crew data |

No session replay, free-text autocapture, personal identifiers, contact fields, search strings, full URL query strings, qualification or crew-list fields in the initial measurement design. Assess technical and privacy settings before enabling. Use consent-aware controls and provide a user-accessible preference reset. Test with the user’s browser; do not generate simulated real lead events. Review authorized URLs and test/office traffic filters. Configure production analytics only after acceptance.

## 4. SEO preparation — preview
Each of the 15 existing templates gets an English static description and localized title, description and social metadata at runtime. Preview routes remain shareable but declare noindex,follow (not access control). This is intentional: no search-engine launch while services and production domain are unsettled. The current JS query-language design does not yet deliver three distinct prerendered language documents; no indexing guarantee or search ranking is claimed. Final domain and URL scheme must be confirmed before canonical and hreflang generation.

## 5. NauSYS integration boundary
No credentials, inventory feed or API access currently verified in this source. In the separate 02 — NAUSYS project, confirm commercial API access and the supported methods/fields before integration. Server adapter must keep API credentials private, normalize inventory and quote validity, handle operator status and currency, and distinguish availability request / option / booking. Never treat a local demo as a confirmed reservation or transaction. Crew list follows actual confirmed advance and signed/limited-access link; operator delivery and receipt recorded securely.

## 6. Browser layout checks
15 templates × 3 language/viewport combinations: RU at 360 px, ES at 320 px, EN at 390 px, using same-origin internal browser test iframes. No page-level horizontal overflow in any of 45 renders. The wide Adventures comparison table remains horizontally scrollable inside its own container. Test harness removed from release. This is browser responsive verification, not real-device Safari/Android validation. Desktop map and RU→ES metadata verified by navigation.
