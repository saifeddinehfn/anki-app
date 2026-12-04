# Learning state and schedule

`lib/learning.mjs` has no browser or network dependencies. The interface stores the current state under `learn-french-v2`. The old `saif-flash-cards-v1` value must remain untouched. Before replacing an unreadable current value with a recovered state, preserve its raw text under a separate recovery key so an export can still recover it.

## State

The schema version is `2`. Top-level fields are `profile`, `cards`, `events`, `journal`, `sessions`, and `savedSentenceIds`.

The learner's initial schedule is A2 self-assessment, 60 minutes on weekdays, 240 minutes on Saturday and Sunday, a 400-day target, and 40 days of A1/A2 consolidation. All schedule values are editable. `profile.level` is the learner's chosen study difficulty; the calendar plan never updates it automatically or certifies proficiency.

`createInitialState(date)` initializes an empty state. `createCard({front,back,...},now)` creates a card. The optional provenance fields are `sourceId`, `sourceUrl`, and `sourceAuthor`.

`parseState(raw,legacyRaw,now)` returns `{state,recovered,warnings}`. `validateImport(parsed,now)` returns `{state,kind,warnings}` or throws without partially changing the state. Supported imports are legacy card arrays, the v2 state, or a backup envelope containing `state`. `mergeImportedCards(state,cards,now)` imports cards without replacing settings or learning history. Card and file size limits apply; text is normalized and bounded, duplicate cards are merged while retaining the latest review record, and duplicate IDs are repaired.

## Reviews

`computeDue(cards,now)` excludes suspended and future cards. `scheduleReview(card,rating,now)` returns a new card with updated schedule and counters. Ratings are `again`, `hard`, `good`, and `easy`. `again` retries after 10 minutes; successful recall expands the interval; difficult ratings expand it more slowly. `reviewPreview(card,now)` exposes the exact proposed intervals. This is a transparent SM-2-inspired schedule, not FSRS.

## Activities and statistics

Activity IDs are `input`, `shadowing`, `recall`, and `retelling`. Use `addActivity(state,type,{id,date,at,minutes,reviews,completed,...})` to append an event. Supplying the same ID twice does not duplicate completion. Dates use `YYYY-MM-DD` in `Africa/Casablanca`, calculated with IANA time-zone data rather than a fixed UTC offset.

`summarizeProgress(state,date,now)` returns `{today:{completedPillars,minutes,reviews,complete},streak,longestStreak,activeDays,completeDays,totalMinutes,totalReviews,cardCount,dueCount,learningCount,stableCount,activeDates}`. A streak is a sequence of days with at least one completed learning activity; an unfinished current day does not erase yesterday's streak. `completeDays` specifically counts days with all four pillars. Incomplete, future, and invalid events do not inflate progress.

`planDay(state,date)` returns `{day,totalDays,elapsedDays,remainingDays,progress,dailyMinutes,weekdayMinutes,weekendMinutes,weekendDays,isWeekend,foundationDays,plannedMinutes,plannedHours,targetDate,phase,stages,activities,estimated,cefrCertified}`. `progress` describes elapsed calendar time, not language acquisition. Planned hours are calculated over the actual dates, including the learner's chosen weekend days. Starting on 2026-12-04 with the default schedule gives 742 planned hours across 400 days.

## Validation

`node --test tests/learning.test.mjs` covers migration, malformed backup recovery, import isolation, deduplication, ID collisions, time zones, leap dates, schedule bounds, growing intervals, repeated completion, streak boundaries, adjustable weekend schedules, and contiguous study-plan stages.
