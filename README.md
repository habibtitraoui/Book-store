# Book-store

Digital Library & Online Bookstore - a responsive Arabic (RTL) web application for
browsing, discovering and buying books. See the project specification for the full
scope: public website, book catalog, e-commerce (cart, checkout, orders, inventory),
content publishing and an admin dashboard.

## Agent skills

This repo ships agent skills under `.claude/skills/` and `.agents/skills/`:

- **Matt Pocock's skills** (`github.com/mattpocock/skills`) - engineering and
  productivity workflows: TDD, code review, debugging, domain modelling, spec and
  ticket flows, grilling, and more.
- **UI/UX Pro Max** (`github.com/nextlevelbuilder/ui-ux-pro-max-skill`) - design
  intelligence: 80 searchable styles, 194 product palettes, 74 font pairings,
  UX guidelines, RTL support, and stack-specific guidance (Next.js, Tailwind,
  shadcn/ui, ...).
- **MotionSites Web Builder** (`github.com/Motionsites-AI/claude-skill`) -
  cinematic landing pages and hero sections built from real reference designs.

35 skills in total. Reinstall or update them with:

```bash
bash scripts/install-skills.sh
```

Details, sources and per-skill usage: [`.claude/skills/README.md`](.claude/skills/README.md).
