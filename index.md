---
title: About
hide_title: true
---

<div class="hero" markdown="1">
# Automated analysis and verification of computer systems

<p class="lead">VeriFIT is a research group at the
<a href="https://www.fit.vut.cz/">Faculty of Information Technology</a>,
Brno University of Technology. We work on making software and hardware
reliable, from the theory of automata and logics to verification tools
that work on real code.</p>
</div>

Our research covers **formal verification**: static analysis, abstract
interpretation, and model checking. It also covers **dynamic analysis**,
**intelligent testing**, and **self-healing** of systems. We do basic research
and also build and evaluate prototype verification tools, many of which
compete successfully in [SV-COMP](https://sv-comp.sosy-lab.org/). See
[Research](/research/) for details.

## Research areas

<div class="grid">
  <div class="card"><h3>Infinite-state systems</h3><p>Static analysis of programs with pointers, dynamic data structures, unbounded concurrency, and recursion.</p></div>
  <div class="card"><h3>Automata &amp; logics</h3><p>Efficient automata algorithms and decision procedures for WS1S, Presburger arithmetic, separation logic, and strings.</p></div>
  <div class="card"><h3>String constraints</h3><p>Solvers for string constraints, with applications to security analysis of web applications.</p></div>
  <div class="card"><h3>Testing &amp; dynamic analysis</h3><p>Noise injection, search-based testing, and self-healing of concurrent software.</p></div>
  <div class="card"><h3>Hardware verification</h3><p>Formal verification of hardware designs given in high-level HDLs.</p></div>
  <div class="card"><h3>Performance analysis</h3><p>Automatic detection of performance regressions between program versions.</p></div>
</div>

## News

<ul class="news">
{% for post in site.posts limit:5 %}
  <li><time datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: "%-d %b %Y" }}</time>
      <a href="{{ post.url | relative_url }}">{{ post.title }}</a></li>
{% endfor %}
</ul>
<p><a href="/news/">All news &rarr;</a></p>
