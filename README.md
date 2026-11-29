# verifit.github.io

Source code of the VeriFIT research group website. It is built with
[Jekyll](https://jekyllrb.com/) and served by GitHub Pages.

The site is in **English** (repository root, URLs `/…`) and **Czech**
(directory `cs/`, URLs `/cs/…`).

## How to edit

| What                         | English                     | Czech                          |
|------------------------------|-----------------------------|--------------------------------|
| Page text                    | `*.md` in the root          | `cs/*.md`                      |
| News                         | `_posts/YYYY-MM-DD-title.md` | `cs/_posts/YYYY-MM-DD-title.md` |
| People                       | `_data/people.yml` (shared, `group_cs` for Czech headings) | |
| Tools                        | `_data/tools.yml` (shared, `description_cs` for Czech) | |
| Projects                     | `_data/projects.yml` (shared, optional `title_cs`) | |
| Collaborators                | `_data/collaborators.yml` (shared, optional `name_cs`) | |
| Awards                       | `_data/awards.yml` (shared, `award_cs`, `note_cs`, …; field list at the top of the file) | |
| Menu, footer, UI texts       | `_data/i18n.yml`            | `_data/i18n.yml`               |
| Contact e-mail               | `_config.yml`               |                                |
| Look & feel                  | `assets/css/style.css`, `_layouts/`, `_includes/` | |

The data files are shared by both languages. A `*_cs` field is used on the
Czech pages; if it is missing, the English value is used.

### Linking translations

Pages (and news items) that are translations of each other have the same
`ref:` in their front matter. The language switch in the header uses it to
jump to the other version. Without a translation, it goes to the other
language's home page.

A news item in both languages looks like this:

```markdown
<!-- _posts/2027-03-01-cav-paper.md -->
---
ref: cav-2027-paper
title: Paper accepted at CAV 2027
---

Our paper *Something Clever* was accepted at CAV 2027.
```

```markdown
<!-- cs/_posts/2027-03-01-clanek-cav.md -->
---
ref: cav-2027-paper
title: Článek přijat na CAV 2027
---

Náš článek *Something Clever* byl přijat na konferenci CAV 2027.
```

You can edit files directly on GitHub (pencil icon). The site rebuilds
automatically within a minute or two after each push to `master`.

## Local preview

```sh
bundle install
bundle exec jekyll serve
# open http://localhost:4000
```
