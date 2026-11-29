---
title: Projects
permalink: /projects/
---

<!-- The list of projects is in _data/projects.yml. Edit that file, not this one. -->

{% assign ongoing = site.data.projects | where: "ongoing", true %}
{% assign past = site.data.projects | where_exp: "p", "p.ongoing != true" %}

{% if ongoing.size > 0 %}
## Ongoing projects

<div class="grid">
{% for p in ongoing %}
  <div class="card">
    <span class="tag">{{ p.from }}{% if p.to != p.from %}–{{ p.to }}{% endif %}</span>
    <h3><a href="{{ p.url }}">{{ p.title }}</a></h3>
    <p>{{ p.funder }}{% if p.id %} · {{ p.id }}{% endif %}</p>
  </div>
{% endfor %}
</div>
{% endif %}

## Past projects

<div class="table-wrap">
<table>
  <thead><tr><th>Years</th><th>Project</th><th>Funder</th></tr></thead>
  <tbody>
  {% for p in past %}
    <tr>
      <td>{{ p.from }}{% if p.to != p.from %}–{{ p.to }}{% endif %}</td>
      <td><a href="{{ p.url }}">{{ p.title }}</a></td>
      <td>{{ p.funder }}{% if p.id %}<br><small>{{ p.id }}</small>{% endif %}</td>
    </tr>
  {% endfor %}
  </tbody>
</table>
</div>

Older projects are listed on the
[FIT group page](https://www.fit.vut.cz/research/group/verifit/projects/).
