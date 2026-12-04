---
name: project-workflow
description: Project organization and development standards for this frontend-only React and TypeScript application. Use when planning features, organizing files, creating components, structuring code, managing dependencies, or reviewing implementation quality.
---

# Project Workflow

## Purpose

This skill defines how to organize, build, and maintain this project.

Its goal is to keep the code understandable, maintainable, and consistent while allowing the project to grow without unnecessary complexity.

This is a frontend-only project. Do not introduce a backend, database, authentication server, or API infrastructure unless the user explicitly requests it.

## 1. Understand Before Implementing

Before making changes:

- Inspect the existing project structure and relevant files.
- Understand how the current feature works before modifying it.
- Identify which components, hooks, styles, and assets are involved.
- Reuse existing solutions when appropriate.
- Avoid creating abstractions before they are actually needed.

Do not assume that a file, component, or dependency exists without checking.

## 2. Project Organization

Organize code according to responsibility and feature scope.

Suggested principles:

- Keep application entry points small.
- Place reusable interface elements in shared component directories.
- Keep feature-specific components close to the feature that uses them.
- Separate complex reusable logic into custom hooks when this improves clarity.
- Keep data, configuration, and presentation concerns separate when appropriate.
- Store static public assets in `public/` when they need stable public paths.
- Keep imported source assets in `src/assets/`.

Do not create folders simply to match a proposed architecture. Introduce directories when there is a real need for them.

Prefer clear, descriptive names for files, components, hooks, and variables.

## 3. React and TypeScript

Follow these conventions:

- Use functional React components.
- Use TypeScript to describe component props, data structures, and function parameters.
- Avoid `any` unless there is a justified reason.
- Keep components focused on a clear responsibility.
- Extract repeated interface patterns into reusable components.
- Use custom hooks when stateful or reusable logic becomes complex.
- Avoid unnecessary prop drilling and excessive component fragmentation.
- Keep state as close as possible to the components that need it.
- Use stable keys when rendering lists.

Do not turn every small element into a separate component. Abstractions should make the code easier to understand, not harder.

## 4. Styling and Interface

Use the styling tools already installed in the project.

- Use Tailwind CSS v4 as the primary styling solution.
- Prefer utility classes directly in TSX components.
- Use the Tailwind CSS v4 @theme directive for shared design tokens when appropriate.
- Reserve custom CSS for global styles, complex animations, and special visual effects that cannot be expressed cleanly with Tailwind utilities.
- Avoid large traditional CSS stylesheets for ordinary component styling.
- Keep visual patterns consistent across related components.
- Avoid unnecessary inline styles.
- Avoid duplicating large groups of utility classes when a reusable component or abstraction would be clearer.
- Make layouts work on mobile and desktop.
- Consider keyboard navigation, readable contrast, and accessible labels.
- Respect reduced-motion preferences when implementing animations.

For visual direction, typography, composition, and design critique, follow the `frontend-design` skill.

For current HTML, CSS, browser APIs, accessibility, and web platform recommendations, follow the `modern-web-guidance` skill when its scope applies.

## 5. Assets and 3D Resources

Keep images, videos, and 3D models organized and easy to identify.

- Use descriptive asset filenames.
- Avoid duplicating large assets.
- Verify asset paths before referencing them.
- Consider loading performance when using large images, videos, or 3D models.
- Load expensive visual resources only when appropriate.
- Keep 3D scene logic separate from unrelated interface logic when this improves maintainability.

Do not add large assets or external services without considering their impact on performance and project size.

## 6. Dependencies and Tools

- Prefer the libraries already installed in the project.
- Do not install a dependency for something that can be handled cleanly with existing tools or native browser capabilities.
- Before adding a dependency, identify the problem it solves and evaluate its maintenance, size, and compatibility.
- Do not introduce backend-related dependencies into this frontend-only project without explicit authorization.

## 7. Implementation Workflow

Work incrementally:

1. Understand the requested feature or change.
2. Inspect the relevant files and existing implementation.
3. Identify the smallest reasonable implementation plan.
4. Explain important architectural or technical decisions when useful.
5. Implement the change without unnecessarily affecting unrelated features.
6. Review the resulting code for consistency and maintainability.
7. Run the appropriate checks, such as the production build.
8. Report what changed, which files were affected, and any remaining limitations.

Do not rewrite entire files when a smaller, targeted change is sufficient.

Do not modify unrelated functionality during a focused task.

## 8. Code Quality

Prioritize:

- Readability over cleverness.
- Reuse when it provides real value.
- Clear separation of responsibilities.
- Consistent naming and formatting.
- Simple solutions over unnecessary abstraction.
- Maintainability over premature optimization.

Avoid duplicated logic, oversized components, unnecessary dependencies, and unexplained magic values.

Add comments when they clarify non-obvious decisions. Do not comment every line.

## 9. Communication and Learning

The user is learning frontend development and wants to understand the decisions made throughout the project.

When explanations are requested:

- Explain unfamiliar concepts in Spanish.
- Use simple, ordered steps.
- Explain why a solution is appropriate, not just what to copy.
- Relate explanations to the actual project files and implementation.
- Distinguish between existing project behavior and newly introduced behavior.
- Do not over-explain basic tools or concepts the user already understands.

Do not hide important architectural decisions behind unexplained code changes.

## 10. Final Verification

Before considering a task complete:

- Check for TypeScript errors.
- Run the production build when appropriate.
- Review browser console errors when the task involves runtime behavior.
- Verify asset paths and resource loading when relevant.
- Check responsive behavior when interface layout changes.
- Clearly report any checks that were not performed.

Never claim that a feature works or that a check passed unless it was actually verified.