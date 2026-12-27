# Administrator redesign: the artboard's look on the existing LMS

Approved by Abdullah on 2026-12-27 ("Start the redesign").

## Why
SkyLab wants the LMS it already has to look like the new design, then grow feature by feature.
This work changes how the LMS looks, not what it does or says. The administrator comes first.

Design source: artboard `SkyLab OS 2.7 Admin review 2` (`#artboard-7852defaad07`) in the shared
"Five linked SkyLab prototypes" artifact. Brand limits: `BRAND_GUIDE.md`.

## Goals
- Every administrator page takes on the artboard's look, on computer, tablet and phone.
- Every page keeps its data, permissions, actions and wording, including leftover English.

## Non-goals
- No backend, database, API or permission change.
- No artboard feature the LMS lacks (notification bell, timetable, waiting list and so on).
- No redesign of sign-in or of the parent and student pages yet. They share the menu, so they get the new one.

## Approaches considered
1. **New look plus two layout changes (chosen):** forms open in a panel from the right, and row actions
   go into one visible button and a "⋯" menu. Closest to the artboard; moves where people click.
2. **New look, same layout:** only colours, type, spacing and labels. Safer, but tables stay crowded.
3. **Continue the 2026-12-26 rewrite:** rejected, because it replaces the original pages and changes sign-in.

## The look
| Part | Decision |
|---|---|
| Colours | night `#072E72`, day `#05B5E5`, ink `#0E1B33`, hairlines `#ECEFF4` and `#DCE2EB`, white page |
| Type | Montserrat 400–700, as in the artboard, served with the app so every computer shows the same. Mont, the brand typeface, needs licensed web files first |
| Side menu | White, 240px (220px below 1280px), always open; the selected item has a cyan edge |
| Page top | Sticky bar with title and main button; small label and description directly below |
| Tables | Bordered, 54px rows; one visible action and "⋯"; below 640px each row is a card |
| Status | Tinted label with an icon, so colour never carries the meaning alone |
| Forms | Panel from the right, 470px (600px for long forms), buttons fixed at the bottom |
| Confirmations and long text | Still a centred pop-up |
| Tablet and phone | From 1024px down, a bottom menu: 5 items (3 below 640px) and "Më shumë", which opens the full menu |

The visible row action is "Ndrysho" when the person may edit, otherwise the first one available.
"Hiq" always sits in the "⋯" menu and still asks for confirmation.

New words, needed by the new controls only: "Më shumë" and, for screen readers, "Më shumë veprime"
and "Navigimi i shpejtë".

## Order
1. Shared look, menu, shared table page and Overview → shown to Abdullah before the rest
2. Applications, students, parents
3. Generations, programs, subjects, groups
4. Payments, attendance, evaluations
5. Users, teachers, settings

## How we know nothing else changed
The text of every administrator page is captured before and after against the same made-up data and compared.
Only the new words above may differ. No check uses the shared Filess database.
