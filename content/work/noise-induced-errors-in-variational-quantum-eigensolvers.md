---
kind: research
title: Noise Induced Errors in Variational Quantum Eigensolvers
description: >-
  How readout and depolarising noise propagate into VQE ground-state estimates,
  measured across 1- and 2-qubit circuits on simulated and hardware-calibrated
  backends.
date: '2026-05-06'
status: presented
tags:
  - Python
  - Noise modelling
  - Readout error
  - Hybrid quantum-classical
  - Reproducible experiments
github: 'https://github.com/skuzmindev/vqe-web'
pdf: '/docs/noise-induced-errors-in-variational-quantum-eigensolvers.pdf'
poster: '/docs/noise-induced-errors-in-variational-quantum-eigensolvers-poster.pdf'
abstract: >-
  The Variational Quantum Eigensolver (VQE) is a hybrid quantum-classical
  algorithm designed to estimate ground state energies of quantum systems. While
  VQE offers significant promise for near-term quantum hardware, real devices
  are susceptible to various forms of noise that can compromise algorithm
  performance. This study investigates the impact of readout errors on VQE
  numerical stability by varying measurement error rates across 1-qubit and
  2-qubit quantum circuits. Using a depolarizing noise model and
  hardware-calibrated backends (FakeManilaV2 and FakeSherbrooke), we analyze how
  increasing error rates affect the probability of measuring the correct ground
  state. Results show that in a 1-qubit system, readout noise causes increasing
  leakage into incorrect states, with the depolarizing model reaching ~20% error
  at a 20% noise rate versus ~1.5% for the hardware backend. In the 2-qubit
  system, noise redistributes measurement probability away from the true ground
  state, with the depolarizing model showing the largest deviations. These
  findings underscore the importance of incorporating error mitigation
  strategies when deploying VQE on real quantum hardware.
authors:
  - Serhii Kuzmin
  - Tristan D. Mineo
  - Juan D. Serna
conference: Celebration of Student Scholars - University of Scranton
---

## Reflection

The poster is what I presented at the Celebration of Student Scholars in May 2026. The paper came later, in December. Writing the paper made me redo parts of the analysis, and a few of my poster conclusions did not hold up. This page is about what changed and why. The poster linked here has two small corrections: the sign of _H_ in the Figure 1 caption and a ZIP code. Everything else is as I presented it.

### The second ground state

On the poster I scored the two-qubit system by one state, |10⟩. That was the state the optimiser landed on. However, _H = Z ⊗ Z_ has two ground states, |01⟩ and |10⟩, and both have energy −1. The exact state already put 4.8% of its probability on |01⟩. A double bit flip turns |10⟩ into |01⟩, which is still a correct answer. Counting only |10⟩ made the noise look worse than it was. At 20% readout error, |10⟩ alone falls to 0.596, while the whole ground subspace falls to 0.675.

### Readout error is a bias

The poster showed the wrong-state probability going up with the error rate. It did not say what that does to the energy. In the paper I worked it out. A symmetric readout error _p_ scales every Z-type expectation value by (1 − 2_p_) per qubit. More shots shrink the error bars, but the gap stays. At _p_ = 20% the two-qubit energy reads −0.350 instead of −1. The good news is that a predictable bias can be divided out. After the correction the energies come back to about −0.99 for one qubit and between −0.95 and −0.97 for two. However, the correction has a price. At _p_ = 20% on two qubits it needs about 7.7 times as many shots for the same precision.

### What the flat line meant

On the poster I compared the noise model with the FakeManilaV2 backend and read the gap as real hardware being more stable. That comparison was not fair. The calibrated backends do not take the readout error rate as an input. Their readout error comes from a fixed snapshot of the device, so their line stays flat at every rate I tested. They behave like the noise model would at about 1% readout error. The range from 5% to 20% was a stress test, several times harsher than those devices.

I also called the synthetic model "depolarizing" throughout the poster. It actually had depolarizing and thermal relaxation errors on the gates, plus the readout error I was varying.

### What I would do next

I optimised the parameters without noise and only added noise when evaluating the result. Next I would like to optimise directly on noisy energies. I would also like to try asymmetric readout error, since a real qubit can relax while it is being measured. Also, both Hamiltonians here are a single Pauli string. Molecular Hamiltonians have many terms acting on different numbers of qubits. Each term is scaled by a different factor, so the minimum itself can move.

---

## Interactive Explorer

The study's figures came from standalone scripts, which makes them fixed — asking what happens at a readout error the study never plotted meant editing a constant and re-running. [VQE Explorer](https://github.com/skuzmindev/vqe-web) removes that step: a FastAPI service imports the same experiment scripts and exposes them as JSON, and a Next.js dashboard drives them across nine scenarios — expectation values, parameter landscapes, COBYLA optimisation traces, and measurement histograms. Every sampling route takes an explicit readout error and RNG seed and echoes both back, so any figure the app draws names the settings that produced it and can be regenerated exactly. The scripts remain runnable on their own and stay the single source of truth for their own noise parameters; the web layer reads them rather than reimplementing them.

One constraint shaped the backend more than any other: Qiskit Aer's hardware-calibrated simulators cost roughly 58 MB each and do not release that memory when dropped, so the app builds one per fake backend and shares it across all nine scenarios instead of constructing one per scenario. It runs locally as a research tool.

---

## Acknowledgements

This work was supported in part by a NASA minigrant awarded through the Pennsylvania Space Grant Consortium.
