---
name: openset-yaml
description: Convert a drafted workout plan (from chat, markdown, notes, or an agent's plan) into a shareable OpenSet 1.4 YAML `.workoutplan` file per the BitForger/openset-yaml guide. Asks clarifying questions, writes the file, and validates it. Use when the user wants to export, share, or standardize a workout/training program as OpenSet YAML.
---

# openset-yaml

Turn an existing workout plan into a `.workoutplan` file that follows https://github.com/BitForger/openset-yaml (guide 1.0, OpenSet 1.4 written as YAML). Work by interviewing the user only about what the draft leaves ambiguous, then generate, validate, and report.

## Workflow

1. **Find the source plan.** Use the plan already in the conversation, or a file/path the user names. If none, ask where it is. Do not invent a plan.
2. **Parse it into days, exercises, sets.** Build an internal table before asking anything: day -> exercises (in order) -> sets (count, target type, target values) -> grouping (straight sets, superset, circuit) -> notes.
3. **Ask questions** for gaps only (see Interview). Ask in small batches (max ~4 questions at a time), with concrete options and a recommended default. Skip anything the draft already answers.
4. **Show a short summary** (days, exercise count, any assumptions) and get a go-ahead if there were non-trivial assumptions.
5. **Write the file** (default name: kebab-case plan name + `.workoutplan`, in the current directory unless the user says otherwise).
6. **Validate** (see Validation) and fix errors. Report remaining expected warnings.
7. **Privacy pass** before handing over (see Privacy).

## Interview

Ask only what is missing or ambiguous:

- **Plan name** (plain text, <= 200 chars) and whether to keep an existing UUID (if re-exporting a plan they shared before, reuse its `id`; otherwise generate a new UUID v4).
- **Days**: which are training days? Drop rest days and any day with no exercises. Max 30 days. Names for each.
- **Exercise IDs**: default library is `free-exercise-db` (IDs like `Barbell_Squat`, `Barbell_Bench_Press_-_Medium_Grip`). For each exercise: map to a free-exercise-db ID if confident (verify against https://github.com/yuhonas/free-exercise-db/tree/main/exercises when unsure), else make it a custom exercise. Ask the user to confirm uncertain matches.
- **Custom exercises**: for each, ask for `instructions` (optional), primary/secondary muscles, equipment, and tracking type (only values from the allowed lists below).
- **Targets per set**: reps, time, or distance? fixed or range? If the draft says "3x8-12", that is 3 sets of `range 8..12`. If "AMRAP"/"to failure", ask whether they want `x_set_type: failure` (set to failure) with no-target reps.
- **Warm-up / drop / failure sets**: confirm which sets get `x_set_type`.
- **Supersets / circuits**: which exercises alternate? 2 exercises = `SUPERSET`, 3+ = `CIRCUIT`. Each exercise in such a series must have the same number of sets.
- **Notes**: keep short per-day and per-exercise notes. Ask if any look personal.
- **Things to drop** (see Privacy): weights, dates, history, personal info. Tell the user they are being removed and why. Ask if the plan description (goal, level, duration, equipment) should go into the day/workout `note` or plan-level text.

Things you must NOT ask the user to supply or embed: their name, account, device, dates, or lifted weights.

## Output format

Use block style, keys in this order, first line exactly:

```yaml
# Workout plan in OpenSet 1.4, written as YAML. Guide: https://github.com/BitForger/openset-yaml
openset_version: "1.4"
type: program
id: <uuid>
name: <plan name>
x_extensions:
  - x_exercises
  - x_set_type        # only if any set uses x_set_type
phases:
  - name: <same as plan name>
    workouts:
      - name: <day name>
        note: <optional>
        library:
          id: free-exercise-db
        blocks:
          - series:
              - execution_mode: SEQUENTIAL
                exercises:
                  - exercise_id: Barbell_Squat
                    note: <optional>
                    sets:
                      - dimensions:
                          - reps
                        reps:
                          type: range
                          min: 6
                          max: 10
x_exercises:
  - id: Barbell_Squat
    name: Barbell Squat
```

### Hard rules

- File: UTF-8, extension `.workoutplan`.
- `openset_version` MUST be the quoted string `"1.4"`. Quote anything that looks like a number/bool/null (`"10"`, `"true"`, `"no"`), contains `: ` or ` #`, or starts with `- [ { * & ! %`.
- Forbidden YAML: anchors/aliases, tags, directives, multiple documents, duplicate keys, non-text keys, `.inf`/`.nan`, nesting > 32. Never use `<<` merges or `*alias` to dedupe repeated sets; write every set out in full.
- One phase named like the plan; each training day is a workout in it. Omit empty notes/lists. At least one day.
- Every exercise has at least one set. Use `exercise_id` (never both `exercise_id` and `name`).
- Every exercise used by ID MUST appear once in `x_exercises` with `id` and `name`. List only used extension names in `x_extensions`.
- Multi-line notes use a `|` block. Notes/instructions <= 4,000 chars; names <= 200.
- Numbers are non-negative. A zero target means no target.

### Sets and targets

| Target | Field | Unit |
| --- | --- | --- |
| Repetitions | `reps` | none |
| Time | `duration` | `s` |
| Distance | `distance` | `m` |

- `type: fixed` + `value`, or `type: range` + `min` < `max`. `duration` and `distance` also need `unit: s` or `unit: m`; the validator rejects them without it. Convert minutes/hours to seconds and km/mi/ft/yd to meters before writing.
- `dimensions` lists the targets used; each listed dimension needs its field. Multiple dimensions allowed (e.g. `distance` + `duration`).
- No target: `type: min`, `value: 1` on the relevant dimension (reps by default). An exercise with no planned sets gets one such set.
- Limits: reps <= 9,999; duration <= 1,000,000 s; distance <= 10,000,000 m; <= 50 sets per exercise; <= 50 exercises per day.
- Repeat a set by writing it multiple times (e.g. 3x8 = three identical set entries).

### Grouping

- Consecutive straight-set exercises -> one `SEQUENTIAL` series.
- Alternating pair -> its own `SUPERSET` series; 3+ -> `CIRCUIT`. Two supersets in a row are two series. Equal set counts per exercise (else validator warning `W008`).
- Order of series/exercises must match the plan's order.

### `x_set_type` (non-working sets)

On the set, next to `dimensions`, NOT in `dimensions`. Must be this map form (plain `x_set_type: warm_up` fails with E015):

```yaml
x_set_type:
  type: fixed
  value: warm_up    # or drop, or failure
```

### Custom exercises

ID `custom.<uuid>`. In `x_exercises` also give (as known):

- `instructions` (omit if empty)
- `primary_muscles`, `secondary_muscles`: abdominals, abductors, adductors, biceps, calves, chest, forearms, glutes, hamstrings, lats, lower back, middle back, neck, quadriceps, shoulders, traps, triceps
- `equipment`: barbell, dumbbell, machine, plate-loaded machine, cable, kettlebells, e-z curl bar, body only, bands, medicine ball, exercise ball, foam roll, other
- `tracking`: weightAndReps, bodyweightReps, duration, distanceAndDuration

Never let an `x_exercises` entry reuse a free-exercise-db ID to redefine a built-in exercise.

## Privacy (MUST)

A plan file says what to do and nothing about the sender. Strip, even from notes and custom app fields:

- weights lifted or suggested (no `load`, no "135 lb" in notes)
- history, PRs, anything done in the past
- exercises the user avoids, or their personal settings
- dates (no `date` fields)
- names, accounts, devices, injuries/medical conditions tied to the person

OK to keep: the plan's goal, level, duration, required equipment. Tell the user about notes and custom-exercise instructions being part of the shared file.

## Validation

The repo ships a checker (Node 18+). Use it when possible:

```sh
git clone --depth 1 https://github.com/BitForger/openset-yaml   # skip if the user already has a copy
cd openset-yaml/tools && npm ci
node validate.mjs /path/to/plan.workoutplan
node to-json.mjs /path/to/plan.workoutplan plan.json   # optional JSON export
```

Ask the user before cloning/installing if not already present, and clone outside their project (a temporary folder is fine). Expected warnings, which you can ignore: `W006` (no date) and `W009` (extension field, once per `x_set_type`). Fix anything else; YAML errors include line numbers. If Node/network is unavailable, self-check against the hard rules above and say the file was not machine-validated.

## Final report

Give the output path, a 3-5 line summary (days, exercise counts, custom exercises), any assumptions made, anything stripped for privacy, and validation result. Offer JSON conversion.
