---
kind: project
title: ARCOps
description: >-
  Open-source operations software for amateur radio clubs — a roster that knows who may legally run the station, access agreements and FCC license sync, in production at the University of Scranton's club.
date: '2026-09-12'
status: in-progress
tags:
  - Python
  - Scheduling constraints
  - Accessibility testing
  - Citizen science
  - Django
  - Role-based access
github: 'https://github.com/w3usr/ARCOps'
---

# What it is

ARCOps (Amateur Radio Club Operations) runs the day-to-day of an amateur radio club: who is operating when, who is allowed to, and the paperwork behind both. It went from first commit to production in twelve weeks, and W3USR, the University of Scranton's club, now uses it to staff contest weekends such as ARRL Sweepstakes in November 2026.

I build it with Dr. Nathaniel Frissell (W2NAF), the club's faculty advisor and a HamSCI investigator. The scheduling and roster, the front end, and the accessibility and browser test suites are mostly mine; accounts and credentials are mostly his. It is free software under the GPL, and any club can run its own installation with its own configuration.

Scheduling is the first phase of a larger plan. HamSCI's NASA-funded work needs operators at many clubs on the air at short notice when a space-weather event hits, so their contacts can serve as measurements of the ionosphere. Getting the right people on the air at a set time is the first half of that. The second phase, still planned, adds the trigger: space-weather alerts that create an event and notify operators, and use at other university clubs.

# What it does

- **A roster that knows who can legally run the station.** Every slot has eligibility rules: a licensed control operator of a high enough class, an approved access agreement, an adult present for a minor. The roster flags any slot that falls short, and an expiring license or agreement flags every future slot that depended on it.
- **Sign-ups, waitlists and check-in.** Members claim seats, a waitlist offers a freed seat to the next person and holds it while the offer is open, and one tap checks in a whole run of back-to-back slots.
- **Access agreements with approval and expiry**, signed in the browser and rendered to a tagged PDF, plus the shared station-computer password, encrypted at rest and shown only to members who currently qualify.
- **FCC license data kept current automatically** from the FCC's own bulk files, so a member's callsign, name and license class come from the public record instead of a form.
- **An installable web app** that works offline for a member's own schedule and messages, with passkeys and optional second factors, and an append-only audit log.

# Challenges and learnings

**Seats are a concurrency problem.** Two members claiming the last seat, a waitlist offer that must hold a seat without anyone sitting in it, a slot that ends while an offer is still open. Each of those is a race with a wrong answer that looks fine until it double-books a station. Every seat change is now one database transaction, an open offer counts as a taken seat, and an ended slot accepts nobody, so the waitlist keeps moving without ever overfilling.

**Time zones, everywhere.** Events are scheduled in UTC, as radio contests are, but members read them in their own zone. Everything is stored and compared in UTC and converted only for display, with the browser telling the server its zone. That surfaced bugs no one would hit locally: CI rendering a roster in Kolkata time, and browsers still reporting `Asia/Calcutta` on systems that only know the new name.

**Accessibility as a test, not a review.** The site serves students and volunteers on whatever device they have, so an automated accessibility sweep runs every page through axe in Chromium, Firefox and WebKit on every change, as one CI job per browser. The roster itself had to stop relying on colour: status marks differ by shape, messages are announced to screen readers, and a stacked cell names its position.

**A public repository with private neighbours.** The application is public; the club's server and DNS configuration live in a private repository that carries it as a submodule. A guard in the checks refuses personal names and private tracker references in code, comments and documents, and comments cite only public records, so nothing from the private side leaks into the public one by accident.

# By the numbers

- About 1,040 commits in twelve weeks, shared with my advisor
- About 43,000 lines of Python, not counting migrations
- 784 automated tests across about 110 files, run in three browser engines in CI

# Tech stack

- **Back end** — Python and Django 5.2 LTS, SQLite in WAL mode, gunicorn behind nginx
- **Front end** — server-rendered templates with htmx, a hand-written service worker and web push
- **Accounts** — django-allauth with Argon2, passkeys and optional second factors
- **Documents** — WeasyPrint for signed agreements, Fernet encryption for the station password
- **Jobs** — systemd timers running Django management commands, including the FCC license import
- **Testing** — pytest, Playwright across Chromium, Firefox and WebKit, axe for accessibility, GitHub Actions
