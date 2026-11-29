---
title: News
permalink: /news/
---

<!-- To add a news item, create a file _posts/YYYY-MM-DD-short-title.md -->

<ul class="news">
{% for post in site.posts %}
  <li><time datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: "%-d %b %Y" }}</time>
      <a href="{{ post.url | relative_url }}">{{ post.title }}</a></li>
{% endfor %}
</ul>
