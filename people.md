---
title: People
permalink: /people/
---

<!-- The list of people is in _data/people.yml. Edit that file, not this one. -->

{% for g in site.data.people %}
<h2>{{ g.group }}</h2>
<ul class="people">
  {% for p in g.members %}
  <li>
    <span class="name">{% if p.url %}<a href="{{ p.url }}">{{ p.name }}</a>{% else %}{{ p.name }}{% endif %}</span>
    {% if p.title or p.note %}<span class="note">{{ p.title }}{% if p.title and p.note %} · {% endif %}{{ p.note }}</span>{% endif %}
  </li>
  {% endfor %}
</ul>
{% endfor %}
