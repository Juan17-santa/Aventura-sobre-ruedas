# Project Instructions

This repository contains project-specific skills for frontend development.

## Available Skills

- `.agents/skills/frontend-design/SKILL.md`: visual direction, typography, composition, accessibility, and design critique.
- `.agents/skills/modern-web-guidance/SKILL.md`: research and retrieval of current HTML, CSS, and browser API recommendations.
- `.agents/skills/project-workflow/SKILL.md`: project architecture, code organization, and development quality standards.

## General Rules

- Read the relevant skill before starting a task that falls within its scope.
- Follow the original skill instructions unless they conflict with the user's explicit requirements.
- Keep the project frontend-only. Do not introduce a backend unless explicitly requested.
- Use React, TypeScript, Tailwind CSS, and the libraries already installed in the project.
- Prefer reusable components and clear separation of responsibilities.
- Avoid unnecessary dependencies, duplicated code, and oversized components.
- Preserve existing functionality when modifying the interface.
- Verify changes with the appropriate build and checks.

## Modern Web Guidance

Before implementing relevant HTML, CSS, browser API, accessibility, animation, or performance patterns, follow the search and retrieval workflow documented in the Modern Web Guidance skill.

## Agent Compatibility

These instructions are project-level guidance for agents that recognize `AGENTS.md`.

Skills are stored locally in `.agents/skills/`. Their automatic discovery depends on the agent being used. Do not install them globally or assume every agent supports the same discovery mechanism.

Explain technical concepts to the user in Spanish when requested. Keep source code, API names, and technical conventions in their original form.