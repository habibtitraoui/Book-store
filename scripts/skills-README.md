# Agent Skills

This project ships agent skills in two standard locations so any skills-compatible
harness picks them up:

| Directory | Read by |
| --- | --- |
| `.claude/skills/` | Claude Code (and any harness that follows the Claude Code layout) |
| `.agents/skills/` | Codex and other Agent-Skills-compatible harnesses |

Both directories hold the same 35 skills. Keep them in sync when updating.

## Sources

| # | Skill set | Upstream repo | What was installed |
| --- | --- | --- | --- |
| 1 | Matt Pocock's skills | `https://github.com/mattpocock/skills` | The promoted set: all of `skills/engineering/` and `skills/productivity/` (27 skills). These are exactly the skills shipped in the repo's `.claude-plugin/plugin.json`. `in-progress/`, `misc/` and `deprecated/` were deliberately left out. |
| 2 | UI/UX Pro Max | `https://github.com/nextlevelbuilder/ui-ux-pro-max-skill` | The orchestrator `ui-ux-pro-max` plus its six sibling sub-skills: `banner-design`, `brand`, `design`, `design-system`, `slides`, `ui-styling`. |
| 3 | MotionSites Web Builder | `https://github.com/Motionsites-AI/claude-skill` | `plugins/motionsites-web-builder/skills/motionsites-web-builder` (16 reference designs, media shelf, technique recipes, screenshot-and-fix loop). |

## Install / update

```bash
bash scripts/install-skills.sh
```

The script re-clones the three upstream repos into a temp directory and re-copies
the skill folders, so it is safe to re-run. It overwrites `.claude/skills/` and
`.agents/skills/` wholesale and regenerates this README from
`scripts/skills-README.md`.

To update a single skill set by hand, re-copy the matching folder out of the
upstream repo into both `.claude/skills/<name>` and `.agents/skills/<name>`.

## Notes

- `setup-matt-pocock-skills` is Matt Pocock's one-time per-repo setup skill. Run it
  once in the agent of your choice if you want it to configure your issue tracker,
  triage labels and docs location.
- The UI/UX Pro Max skills carry a Python search CLI. It needs Python 3 (standard
  library only):

  ```bash
  python3 .claude/skills/ui-ux-pro-max/scripts/search.py "bookstore" --design-system
  ```

  Useful flags for this project: `--rtl full`, `--stack nextjs`, `--lang ar`.
- The MotionSites skill's look-and-fix loop needs Playwright if you want it to
  screenshot pages itself:

  ```bash
  pip install playwright && python -m playwright install chromium
  ```
