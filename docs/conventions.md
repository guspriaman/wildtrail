# Project Conventions

## Naming

- Use `PascalCase.tsx` for reusable React components.
- Use `camelCase.ts` for utility files in `src/lib` only when the file is not a React component.
- Use `SomethingPage.module.scss` for page-level styles.
- Use `CreatePage.module.scss` for admin create flows.
- Use `EditPage.module.scss` for admin edit flows.
- Use `ComponentName.module.scss` for shared component styles.
- Use `route.ts` for App Router API endpoints.

## App Router

- Keep route files as `page.tsx`, `layout.tsx`, and `route.ts`.
- Place route-specific styles next to the route that uses them.
- Prefer folder-local styles before creating global styles.

## Components

- Put shared UI in `src/components`.
- Keep admin-only helpers in `src/app/admin/_components`.
- Avoid creating duplicate `V2` components unless the old component is still actively needed.
- Remove unused components instead of leaving dead alternatives in the tree.

## Styling

- Use `SCSS Modules` as the default styling approach.
- Use `src/app/globals.css` only for reset, tokens, typography, and global utilities.
- Reuse shared admin mixins from `src/styles/_admin-tools.scss` for cards, buttons, inputs, tables, and modals.
- Prefer CSS variables from `:root` over hardcoded colors when a token already exists.

## TypeScript

- Prefer explicit types for API responses, route params, and component props.
- Put shared domain types in `src/types`.
- Add package shims only in `src/types/external.d.ts`.

## Cleanup Rules

- If a component is no longer imported anywhere in `src`, delete it.
- If a style file no longer has an importer, remove it in the same change.
- When renaming files, update imports in the same commit/change so `tsc` and `lint` stay green.

## Validation

- Run `node node_modules\\typescript\\bin\\tsc --noEmit`
- Run `npm run lint`

## Current Direction

- Backend API is TypeScript-first.
- Admin and public pages should follow the naming patterns above.
- New files should match the existing structure instead of introducing new naming variants.
