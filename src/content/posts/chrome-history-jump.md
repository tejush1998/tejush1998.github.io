---
title: "Why chrome://history kept jumping back to the top (and a 3-line fix)"
description: "Tracking down a 15-year-old Chromium bug, throwing away the first patch, and landing 3 lines of C++ without compiling locally."
date: 2026-12-25
audio: /audio/chrome-history-jump.mp3
---

Every once in a while I'll go digging through my browser history for something I read a week or a month ago. For the last five years, the same infuriating thing would happen: I'd be miles down the page, scrolling through old entries, and out of nowhere the whole list would wipe itself and throw me back to the top.

I always assumed it was just Brave being weird, since Brave is my daily browser. Turns out people on Chrome had been complaining about the exact same jump for years. Chromium's bug tracker has around ten separate reports for it, with close to a hundred comments between them, including [one from 2018](https://issues.chromium.org/issues/41394691) that stayed open for eight years.

The git history goes back even further. Someone actually fixed an [early 2010 version](https://issues.chromium.org/issues/40420494) of this bug in [April 2011](https://github.com/chromium/chromium/commit/058749bb1d) by making `chrome://history` stop reloading whenever something got deleted outside the page. Two months later, someone complained that [clearing browsing data didn't refresh an open history tab](https://issues.chromium.org/issues/41376537). To fix that, on [June 9, 2011](https://github.com/chromium/chromium/commit/9f39293c05), Chromium wired the reload listener back up, which brought the jump back with it.

## Why nobody could reproduce it

I finally got annoyed enough to ask Claude to look into it. Brave uses Chromium's history code unchanged, and the cause was pretty simple.

Chromium keeps 90 days of local history. Every 30 seconds to 5 minutes, a background job wakes up and deletes visits that have just aged past 90 days. Whenever *anything* gets deleted from history, Chromium notifies `chrome://history`, and the page reacts by throwing away everything you've scrolled through and reloading from the top.

Of course QA could never reproduce it, which is why most of those reports were closed as Won't Fix or Obsolete. They test on fresh profiles, and a fresh profile doesn't have 90-day-old visits constantly expiring in the background. Once I confirmed it on my own machine, I filed [crbug.com/591206578](https://issues.chromium.org/issues/591206578) with the cause and left it there.

## Throwing away the first patch

A couple of weeks went by without much happening on the bug, so I figured, why not try fixing it myself? I knew Chromium was open source, though I honestly didn't expect they'd take a patch from a random first-time contributor (irrational, I know).

There was also a practical constraint: I'm on an 8 GB MacBook Air, which has no chance of compiling Chromium's C++ engine. So the first patch the agent wrote stayed completely in TypeScript. If a deletion arrived while you were scrolled down, it would just hold off on reloading until you scrolled back to the top.

Earlier open-source PRs had taught me to understand the original author's intent before changing anything, so I stopped and asked: why does the page reload on deletions at all?

Privacy, as it turns out. If you delete a site in another tab, or wipe history from another synced device, an open `chrome://history` tab shouldn't keep showing what you just erased. Deferring reloads in the UI would have broken that.

Once you look at the C++ side with that in mind, the fix is tiny. Chromium already tracks an `is_from_expiration()` flag that separates automatic 90-day housekeeping from deletions a user actually asked for. The history service was just ignoring it.

```cpp
if (deletion_info.is_from_expiration()) {
  return;
}
```

Three lines of C++ and a short unit test. I uploaded [CL 8978045](https://chromium-review.googlesource.com/c/chromium/src/+/8978045) and let Chromium's bots compile and run the tests for me. Reviewers were helpful, and it landed on December 24 as commit [`1193ebf`](https://github.com/chromium/chromium/commit/1193ebf2bd7d74cd501c601f4a6ff8e277aaf787).

## Closing thoughts on agents

I get why people are tired of AI-generated pull requests. Drive-by patches from someone who hasn't read the code waste maintainers' time, and the agent's first patch here would have been one of them.

At the same time, working with coding agents over the last year has given me a lot more nerve about jumping into unfamiliar codebases. For me, agents mostly just removed the wall between being annoyed by something and actually trying to fix it. When Chrome 162 ships in February, a tiny bug that has been resetting people's scroll bars since June 9, 2011 is finally going to stop happening.
