---
title: Research
permalink: /research/
lead: >-
  We study automated analysis and verification of computer systems. Our work
  ranges from foundations (automata, logics, decision procedures) to tools
  that are evaluated on real-world code.
---

## Static analysis and verification of infinite-state systems

We develop formal methods for systems whose state space is infinite. Examples
are programs with pointers and dynamic linked data structures, concurrent
programs with an unbounded number of threads, and programs with unbounded
integers, arrays, recursion, or communication channels. Our techniques are
based on automata, logics, and graph theory. They are implemented in tools
such as [Predator](/tools/), [Forester](/tools/), and [2LS](/tools/).

## Finite automata and logics

We design efficient algorithms for finite (word and tree) automata, such as
simulation-based reduction and antichain-based inclusion checking. We use
them to build decision procedures for logics like WS1S, Presburger
arithmetic, and separation logic. Applications include learning of regex
patterns and network traffic analysis.

## String constraints

We develop decision procedures for string constraint languages. They target
the analysis of security vulnerabilities in web applications, such as SQL
injection and cross-site scripting (XSS).

## Testing and dynamic analysis of concurrent software

We work on intelligent testing and dynamic analysis of (mainly concurrent)
programs. Our techniques include noise injection, extrapolation, data
mining, and machine learning. We also study self-healing, i.e. automatic
correction of errors at run time.

## Hardware verification

We work on formal verification of hardware designs described in high-level
hardware description languages, such as pipelined microprocessors and
circuits with multiple clock domains.

## Collaboration

We collaborate with the following institutions and companies:

{% for c in site.data.collaborators %}
- {% if c.url %}[{{ c.name }}]({{ c.url }}){% else %}{{ c.name }}{% endif %}
{%- endfor %}
