# verifit.github.io

Source code of the VeriFIT research group website. It is built with
[Jekyll](https://jekyllrb.com/) and served by GitHub Pages.

## How to edit

| What                         | Where                                  |
|------------------------------|----------------------------------------|
| Page text (About, Research…) | `*.md` in the repository root           |
| People                       | `_data/people.yml`                     |
| Tools                        | `_data/tools.yml`                      |
| Projects                     | `_data/projects.yml`                   |
| Collaborators                | `_data/collaborators.yml`              |
| News                         | add `_posts/YYYY-MM-DD-title.md`       |
| Menu, footer contact         | `_config.yml`                          |
| Look & feel                  | `assets/css/style.css`, `_layouts/`    |

A news item looks like this:

```markdown
---
title: Paper accepted at CAV 2027
---

Our paper *Something Clever* was accepted at CAV 2027.
```

You can edit files directly on GitHub (pencil icon). The site rebuilds
automatically within a minute or two after each push to `master`.

## Local preview

```sh
bundle install
bundle exec jekyll serve
# open http://localhost:4000
```
