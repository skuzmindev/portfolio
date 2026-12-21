---
kind: project
title: Surface Evolver Desktop App
description: >-
  A desktop app for macOS and Linux built around Ken Brakke's Surface Evolver,
  a 190,000-line C engine for minimising the energy of constrained surfaces. It
  wraps the engine in a three-pane interface with a live WebGL viewer.
date: '2026-08-29'
status: completed
tags:
  - C
  - Process isolation
  - FFI safety
  - Cross-process IPC
  - Anti-corruption layer
  - Legacy modernisation
github: 'https://github.com/skuzmindev/surface-evolver'
demo: 'https://skuzmindev.github.io/surface-evolver-landing/'
---

## From capstone to passion project

Surface Evolver started as my capstone project in February 2026. Surface Evolver itself is Ken Brakke's engine for minimising the energy of constrained surfaces. It is 190,000 lines of C, and researchers have used it since the early 1990s. However, it ships as a terminal program with an X11 graphics window, which is a hard sell in 2026. My goal was to keep the engine exactly as it is and give it a window people would actually open.

For the capstone I built it as a web app. A Python backend called the engine through ctypes, and a React viewer drew the surface in the browser. After the capstone was over, I kept going. It had turned into a project I really cared about. Over the summer it became a desktop app. The backend moved from Python to Bun and TypeScript, and the shell moved from Electrobun to Tauri. In August I rewrote the engine worker in Rust. Today it ships as an installer for macOS and Linux, with no compiler, no X11 and no build step. The [README](https://github.com/skuzmindev/surface-evolver) lists what the app does. This page is about what building it taught me, including the mistakes.

## Working with legacy code

Working in old code I did not write was new to me. The engine is 115 C files in one flat folder. Early on I wrote a small call graph tool just to see which functions called which. The harder part was that the engine assumes it is the whole process. Its globals cannot be initialised twice. Unrecoverable errors call `exit()`. It installs its own signal handlers, and a failed file open can drop into a prompt on stdin. Each of those is fatal inside a GUI app.

I learned to work with the code as it is. I kept the engine source untouched and put all the coupling in one C facade. That paid off when I re-forked the engine from upstream, because only three files broke. For the process problems, I stopped fighting the engine and built around it. Each engine instance lives in its own worker process, which the backend starts and kills. That one choice gave me crash isolation, a way to stop an engine that hangs, and a clean engine state on every load.

## FFI, IPC and RPC

This project is where I learned these three by needing them.

**FFI.** I wrote the bridge to C three times: with Python's ctypes, then with Bun's FFI, and finally in Rust with `libloading`. Each time I wrote the C signatures by hand, and no compiler could check them. A mistake at an FFI boundary does not raise an error. It corrupts memory. One accessor reported a variable stride, but the C side always wrote three doubles. If I had sized a buffer from that stride, it would have overflowed the heap on 2-D models without any warning. So I wrote a test that parses the C header and the Rust declarations and checks that they agree. If they drift apart, CI fails before any memory gets corrupted.

**IPC.** The worker talks to the backend over stdin and stdout, one JSON message per line. It is IPC at its simplest, and it was enough. It still had a mistake I only found in November. The worker was writing each reply in many small pieces, one per JSON token. Now it writes each reply in one go.

**RPC.** Between the UI and the backend there is a single `rpc(method, params)` command over 14 methods. That narrow seam was the most useful decision in the project. When I moved the app from Electrobun to Tauri, the frontend change was one file of 17 lines.

## API design is mostly taking things away

The C facade went from 49 exports to 28. It is 29 today, after a periodic-facet accessor. The worker went from 10 commands to 6. Anything the engine's own command language could already do did not need a second structured path to keep correct. I removed the physics and named-quantity panels, because `set gravity_constant 980` and `print body[1].volume` already work from the command line.

I also stopped claiming models the app could never draw correctly. Rejecting `STRING` and `SIMPLEX` took the bundled library from 17 of 27 files rendering to 20 of 20 loading and meshing. Windows went the same way. Its native build crashed on every recoverable engine error. Shipping nothing beats shipping a broken installer.

## Building with AI

I used AI to write a lot of this code. All the final decisions were mine. However, when I built the prototype, I relied heavily on the AI's judgement of what was best. Not all of its decisions were good ones, and many bugs followed. The app also grew things nobody needed. In August I deleted 12 C accessors that nothing called. One was 135 lines of mean-curvature code for a heatmap I had already removed.

To recover, I changed how I work. I review every change before it goes in, and I build in small steps. When I ported the worker to Rust, I reviewed the port as if someone else had written it. It had no functional tests at all, while the C facade under it had 72. Its loops also trusted C's return values to stay inside the buffers. I added the tests and clamped every buffer to what was allocated. I mutation-tested the FFI guard too, because a guard that has never been seen to fail is worth nothing. In November I drove the real app on macOS and checked it by screenshot. That smoke test found eight problems the unit tests could not see. I fixed each one test first and then checked it again in the running app.

## Vibe coding and engineering

The biggest thing I learned is the difference between vibe coding and software engineering. AI can write code that runs. It does not know why this engine cannot be initialised twice, or what happens when a buffer is sized from the wrong number. Those are first principles, and I had to understand them myself. Now I treat AI-generated code more carefully. I see it as a draft that I need to understand before it goes in.

## Where it is now

The app ships as a rolling release, rebuilt from every commit that passes CI. Curved Lagrange patches still render as straight edges. The macOS builds are not notarized yet, so the first launch needs right-click and Open. Everything known is tracked in the [issues](https://github.com/skuzmindev/surface-evolver/issues).
