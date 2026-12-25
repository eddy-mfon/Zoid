# Zoid session notes

## Branches / GitHub
- Remote: https://github.com/eddy-mfon/Zoid.git
- PR #3: feat/user-profiles-backend -> feat/accounts-backend-auth. Latest pushed commit afb24de (reload fix, profile UX, image removal cleanup, safe failed saves with Retry). Backend Jest 26 suites/178 tests pass at that point.
- Current branch: feat/empty-loading-categories, branched from afb24de. Work in progress, NOT committed yet.
- Pushes/commits need require_escalated=true. Commit trailer: Co-authored-by: Manus <dev-agent@manus.ai>
- .manus/ is untracked scratch, never commit.
- IMPORTANT: User runs dev server themselves in their own terminal on port 5173: `cd C:\Users\user\source\Zoid\frontend` then `node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5173 --strictPort`. Do NOT start servers myself (sandbox processes get killed / block port). User just refreshes browser; Vite hot-reloads.

## Current task (user approved): Empty states, Loading states, Community categories, Dynamic categories
User decisions:
- Categories: dropdown of sport categories ONLY, users must NOT type custom categories.
- Document everything that becomes fully functional only in later items (posts/archives backend integration, auto-categorization) so it is not forgotten.
- Auto-categorization idea (user's head): when a post (community) or story (archives) is made, something automatically filters/categorizes it, like an intelligence; backend automatically adds new category. It gets its OWN future feature branch. Document best cost-effective approach now. NOT implementing auto-categorization in this branch.

## Implemented so far on feat/empty-loading-categories (uncommitted)
- New: frontend/client/src/components/prototype/EmptyState.tsx (icon,title,message,actionLabel,onAction,compact; uses .empty styles).
- New: frontend/client/src/components/prototype/LoadingState.tsx (Spinner, LoadingBlock, SkeletonCard, SkeletonGrid, SkeletonList).
- CSS in zoid-prototype.css: .empty-state, .spinner + @keyframes spin, .loading-block, skeleton shimmer (.sk, .sk-avatar/line/media), .btn[disabled], .comp-cat select layout.
- zoidData.ts: SPORT_CATEGORIES (= SPORTS names), normalizeCategory(), categoriesInUse() (sports first + extras from content, deduped case-insensitive).
- ZoidPrototypeContext.tsx: cat (legacy/landing), communityCat/setCommunityCat, archiveCat/setArchiveCat, postCat/setPostCat (default Football), dynamicCats computed from notes.sp + stories.cat. post() now sets sp: normalizeCategory(postCat). publish() sets cat: normalizeCategory(w.cat).
- Shared.tsx Pills: now Pills({kind?: "archives"|"communities"}), options ["All", ...dynamicCats]; communities uses communityCat, archives syncs archiveCat+cat. Composer: added Category dropdown (dynamicCats) above tools.
- Views.tsx: LandingView uses EmptyState for no stories/posts (+ SkeletonGrid when !authReady), CommunitiesView has Pills kind=communities + filtering by communityCat + EmptyState + SkeletonList when !authReady, ArchivesView filters by archiveCat/cat + EmptyState + SkeletonGrid when !authReady, WriteView select uses dynamicCats, EventsView uses EmptyState, ProfileView tabs use EmptyState with actions (go imported).

## Remaining to do
1. Loading states wiring: App.tsx authReady gate currently returns null -> show LoadingBlock instead. AuthModal busy states for sign-in/Google/reset/recovery/signup (disable buttons + Spinner). Consider making context nextStep return Promise<void> so AuthModal can await signup busy state. EditPanel Save button already shows "Saving..."; optionally add Spinner there.
2. Documentation file (e.g. docs/empty-loading-categories-and-auto-categorization.md): document implemented empty/loading system + usage; deferred backend work (relax fixed category enums in posts DTOs: currently @IsIn(['football','basketball','baseball','track']) in create-post.dto.ts/update-post.dto.ts/list-posts-query.dto.ts; archives DTO category; posts/archives frontend fetching Items 5/6 plug in SkeletonGrid/List); auto-categorization design for its own future branch: cost-effective phased approach — Phase 1 deterministic keyword/sport dictionary rules on title/body/hashtags server-side, confidence + fallback to creator-chosen category, user override via dropdown; Phase 2 optional LLM/embeddings only for low-confidence; categories table (id, slug unique normalized, display_name, source manual/auto, created_at) + category_id FK on posts/archive_stories, upsert on publish, background job option, audit/confidence logging, moderation. Keep dropdown-only UX.
3. Verify: frontend `& .\node_modules\.bin\tsc.cmd --noEmit` then `& .\node_modules\.bin\vite.cmd build` in frontend dir (npx fails with AuthorizationManager; use local .bin .cmd). Backend unchanged this branch.
4. Tell user to refresh http://127.0.0.1:5173 and test: Communities category pills filter, composer dropdown sets category, empty states (pick category with no content), loading skeleton on reload, profile tab empties. Do NOT commit/push until user confirms/tests (previous pattern: summarize, await go-ahead).

## Key files
- frontend/client/src/App.tsx (authReady gate)
- frontend/client/src/contexts/ZoidPrototypeContext.tsx (cat state ~line 237+, post ~820, publish ~847, saveProfile ~652, toast with Retry action)
- frontend/client/src/pages/prototype/Views.tsx (Landing/Communities/Archives/Profile/Write/Events)
- frontend/client/src/components/prototype/Shared.tsx (Pills ~79, Composer ~397), AuthModal.tsx, Toast.tsx (action support), Icon.tsx (trash icon added)
- frontend/client/src/lib/zoidData.ts (SPORTS, CATS, new helpers after CATS line ~104)
- backend/src/modules/profiles/* (avatar removal: empty avatarUrl clears + deletes old file after successful update; cover '' clears)
- backend posts DTOs fixed category enum (deferred)

## Backend deploy caveat (still pending)
Cover + avatar-removal need backend deploy; migration backend/supabase/migrations/20261225100000_profile_cover.sql must be applied to Supabase cloud before/with backend deploy.
