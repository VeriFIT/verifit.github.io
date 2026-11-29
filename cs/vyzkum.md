---
ref: research
title: Výzkum
permalink: /cs/vyzkum/
lead: >-
  Zabýváme se automatizovanou analýzou a verifikací počítačových systémů –
  od teoretických základů (automaty, logiky, rozhodovací procedury) až po
  nástroje vyhodnocované na reálném kódu.
---

## Statická analýza a verifikace systémů s nekonečně mnoha stavy

Vyvíjíme formální metody pro systémy s nekonečným stavovým prostorem.
Příkladem jsou programy s ukazateli a dynamickými seznamovými datovými
strukturami, paralelní programy s neomezeným počtem vláken nebo programy
s neomezenými celými čísly, poli, rekurzí či komunikačními kanály. Naše
techniky vycházejí z teorie automatů, logiky a teorie grafů a jsou
implementovány v nástrojích, jako jsou [Predator](/cs/nastroje/),
[Forester](/cs/nastroje/) a [2LS](/cs/nastroje/).

## Konečné automaty a logiky

Navrhujeme efektivní algoritmy pro konečné (slovní i stromové) automaty,
například redukci pomocí simulací nebo testování inkluze založené na
antiřetězcích. Využíváme je k tvorbě rozhodovacích procedur pro logiky,
jako jsou WS1S, Presburgerova aritmetika nebo separační logika. Mezi
aplikace patří učení regulárních vzorů a analýza síťového provozu.

## Řetězcová omezení

Vyvíjíme rozhodovací procedury pro jazyky řetězcových omezení. Cílem je
analýza bezpečnostních zranitelností webových aplikací, jako jsou SQL
injection nebo cross-site scripting (XSS).

## Testování a dynamická analýza paralelního softwaru

Zabýváme se inteligentním testováním a dynamickou analýzou (zejména
paralelních) programů. Používáme vkládání šumu, extrapolaci, dolování
z dat a strojové učení. Studujeme také samoopravování (self-healing),
tj. automatickou opravu chyb za běhu.

## Verifikace hardwaru

Věnujeme se formální verifikaci hardwarových návrhů popsaných ve vyšších
jazycích pro popis hardwaru, např. procesorů s řetězeným zpracováním
instrukcí nebo obvodů s více hodinovými doménami.

## Spolupráce

Spolupracujeme s následujícími institucemi a firmami:

{% include collaborators-list.html %}
