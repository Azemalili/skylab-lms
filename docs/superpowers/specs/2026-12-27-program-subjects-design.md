# Programs, subjects and generation numbers

Approved by Abdullah on 2026-12-27.

**Why:** set up a program once, with its subjects, and reuse it when creating groups and generations.

## What changes

1. **Generation form, "Programet":** a dropdown of the branch's active, non-archived programs. One or more can be ticked.
2. **Generation number:** given by the server when a generation is created: highest existing number plus one. Not in the form, not editable, still shown in the table.
3. **Program form:** the "Aktiv" checkbox is gone when adding and editing. New programs start active. "Arkivo" switches a program off.
4. **Program form, "Lëndët":** a dropdown to tick the program's subjects. Optional.
5. **New group:** choosing a program fills in its subjects. Any can be removed and others added.

## Rules

- One number sequence for all branches, because `gjenerata.number` is unique across the whole table. Existing numbers stay.
- Saving a program never changes whether it is active.
- A program's subjects must belong to its branch.
- Every subject in a group still needs a tutor. It is filled in when exactly one tutor is qualified.
- Choosing another program in a new group swaps the filled-in subjects and keeps those added by hand.
- Changing a program's subjects affects only groups created afterwards. Editing an existing group fills in nothing.
- A generation still needs programs that have groups with subjects and tutors.

## Approaches

- **Picked: a `program_subjects` link table.** The same shape as `subject_tutors`, and the database keeps the links valid.
- A JSON list on `packs`: no new table, but it could point at deleted subjects.
- Working subjects out from a program's groups: no database change, but a new program would have none to offer.

## Database

`lms-backend/database/016_program_subjects.sql` adds one empty table and changes no existing one. Apply it **before** starting the new server version, because reading programs needs it.
