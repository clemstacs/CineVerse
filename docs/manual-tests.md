# CineVerse manual test record

Local demo, December 19, 2026. Results reported by the project lead before the filter update.

| Test | Expected | Observed | Result |
|---|---|---|---|
| Create | Save one movie | My list showed 1 | Pass |
| Read | Display saved counts and rating | Dashboard showed 1 saved, 1 watched, 0 watching and 5.0/5 | Pass |
| Update | Change watching status and rating | Lead confirmed successful update | Pass |
| Delete | Remove the saved film | Lead confirmed successful deletion | Pass |
| Account separation | B cannot see A’s saved records and A retains them after signing back in | Lead confirmed two-account test | Pass |

## Checks to repeat on the updated project

| Test | Expected | Actual |
|---|---|---|
| Filter by Watching with Ponyo watching and Spirited Away watched | Only Ponyo remains | Pending |
| Combine Watching and rating 5 with Ponyo rated 4 | No matches, Reset restores both | Pending |
| Sort by highest rating | A 5 precedes a 4 | Pending |
| Create, edit, delete and reload | Success messages and persisted changes | Pending |
| Narrow viewport at 390 px | Filters and cards fit the screen | Pending |
| Server ownership checks in CinemaTest on isolated test database | Another user's update and deletion return 403 | Pending on final installation |
