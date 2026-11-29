---
title: Tools
permalink: /tools/
lead: >-
  We implement our methods in prototype tools, most of them available as open
  source. For questions about a tool, contact its authors or the group.
---

<!-- The list of tools is in _data/tools.yml. Edit that file, not this one. -->

{% for c in site.data.tools %}
<h2>{{ c.category }}</h2>
<div class="grid">
  {% for t in c.tools %}
  <div class="card">
    <h3>{% if t.url %}<a href="{{ t.url }}">{{ t.name }}</a>{% else %}{{ t.name }}{% endif %}</h3>
    <p>{{ t.description }}</p>
  </div>
  {% endfor %}
</div>
{% endfor %}
