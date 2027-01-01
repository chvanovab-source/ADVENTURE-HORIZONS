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

## 3. Analytics implementation — release 32, first live event unverified
PostHog project observed 01.01.2027: Default project, EU ingestion host, IP anonymization enabled, no event received (ingested_event=false). The release 32 source installs a consent-gated HTML SDK on the published preview host only. The client ingestion token is public SDK configuration, not an account API credential; no personal access token is stored. Local browser choice can be changed through the footer. The first actual consented event must be verified before reporting analytics operational.

Measurement (implemented in prototype unless described as future):
| Event | When | Allowed dimensions |
|---|---|---|
| $pageview / $pageleave | One page view after opt-in, page leave when SDK can deliver | page_id, language, source_group, preview, test_visit; sanitized path |
| section_opened | Explicit click to a key service | section_id, language |
| charter_search_prepared | Successful local search/preparation | page_id, language only; no form input values |
| enquiry_prepared | Local preview only, not a lead | service, language |
| enquiry_submitted | Backend accepted actual enquiry in future production | service, language; no customer identifier |
| tool_export_requested | Explicit export click; not verified completion | tool_id, format, language |
| media_opened | Video player or known original article/channel deliberately opened | fixed publication_id, format, language |
| first_step_completed | Local recommendation calculated | page_id and language only |
| booking_confirmed | Future backend confirms booking | region/category only; no booking ID, price detail or crew data |

No session replay, free-text autocapture, personal identifiers, contact fields, search strings, full URL query strings, qualification or crew-list fields in the initial measurement design. Assess technical and privacy settings before enabling. Consent-aware controls and preference reset implemented. The SDK before_send gate drops unknown events and all non-allowlisted properties, with a sanitized current URL. The preview/test_visit properties distinguish test and prototype activity; passing ah_test=1 marks the consented browser session as a test. Test with the user’s browser; no simulated real lead events. Review authorized URLs and test/office traffic filters. Confirm initial live event and properties, then configure reporting and review privacy/retention prior to production.

## 4. SEO preparation — preview
Each of the 15 existing templates gets an English static description and localized title, description and social metadata at runtime. Preview routes remain shareable but declare noindex,follow (not access control). This is intentional: no search-engine launch while services and production domain are unsettled. The current JS query-language design does not yet deliver three distinct prerendered language documents; no indexing guarantee or search ranking is claimed. Final domain and URL scheme must be confirmed before canonical and hreflang generation.

## 5. NauSYS integration boundary
No credentials, inventory feed or API access currently verified in this source. In the separate 02 — NAUSYS project, confirm commercial API access and the supported methods/fields before integration. Server adapter must keep API credentials private, normalize inventory and quote validity, handle operator status and currency, and distinguish availability request / option / booking. Never treat a local demo as a confirmed reservation or transaction. Crew list follows actual confirmed advance and signed/limited-access link; operator delivery and receipt recorded securely.

## 6. Browser layout checks
15 templates × 3 language/viewport combinations: RU at 360 px, ES at 320 px, EN at 390 px, using same-origin internal browser test iframes. No page-level horizontal overflow in any of 45 renders. The wide Adventures comparison table remains horizontally scrollable inside its own container. Test harness removed from release. This is browser responsive verification, not real-device Safari/Android validation. Desktop map and RU→ES metadata verified by navigation.
