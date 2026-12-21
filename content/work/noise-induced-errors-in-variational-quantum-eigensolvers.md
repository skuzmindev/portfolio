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

The poster is what I presented at the Celebration of Student Scholars in May 2026. Looking back at it in December, I found that some of my initial analysis had flaws. The data itself holds up. I reran every experiment from the poster, and all eight leakage percentages came back within one error bar. However, a few of the things I said about that data were wrong or went too far. I kept the poster as I presented it, with two small fixes: the sign of _H_ in the Figure 1 caption and a ZIP code. The corrections are below as errata.

## Errata

### 1. The noise model was more than depolarizing

The poster calls the synthetic model "depolarizing". It actually had three errors: depolarizing and thermal relaxation errors on the gates, plus the readout error I was varying. Also, the readout error does almost all of the work. On one qubit the gates add a fixed 0.55 percentage points of leakage, and the rest is the readout setting itself. That is 91% of the leakage at 5% readout error and 98% at 20%. So the rising curve on the poster mostly shows the readout error I put in coming back out.

### 2. The hardware comparison was not fair

On the poster I compared the noise model with FakeManilaV2 and FakeSherbrooke and read the gap as real hardware being more stable. However, the calibrated backends do not take the readout error rate as an input. They use a fixed snapshot of the device. On the qubit my circuit ran on, FakeManilaV2 has about 1.4% readout error, and FakeSherbrooke is below 1% on both qubits I used. That is why their bars stay flat across all four figures. The range from 5% to 20% was a stress test, several times harsher than those devices. My conclusions about rising error rates hold for the noise model only.

### 3. The two-qubit system has two ground states

I scored the two-qubit system by one state, |10⟩, the state the optimiser landed on. However, _H = Z ⊗ Z_ has two ground states, |01⟩ and |10⟩, and both have energy −1. A double bit flip turns |10⟩ into |01⟩, which is still a correct answer. Counting only |10⟩ made the noise look worse than it was. At 20% readout error, |10⟩ alone falls to 0.62, while the two together fall to 0.67.

Which of the two the optimiser finds also depends on the SciPy version. With SciPy 1.15 it lands on |10⟩, which matches the poster. With 1.16 it lands on an even mix of both. The sum of the two stays the same, so that is the number I should have reported.

### 4. I did not look at the energy

The poster showed the wrong-state probability going up with the error rate. However, VQE is about the energy, and the poster never reported it. A symmetric readout error _p_ scales every Z-type expectation value by (1 − 2_p_) per qubit. At 20% readout error the one-qubit energy reads −0.59 and the two-qubit energy reads −0.34, instead of −1. More shots shrink the error bars, but the gap stays.

### What I would do next

The readout bias is predictable, so it can be divided out. That is the first thing I would add, along with how many extra shots the correction costs. I optimised the parameters without noise and only added noise when evaluating the result. Next I would like to optimise directly on noisy energies. I would also like to try asymmetric readout error, since a real qubit can relax while it is being measured. Also, both Hamiltonians here are a single Pauli string. Molecular Hamiltonians have many terms acting on different numbers of qubits. Each term is scaled by a different factor, so the minimum itself can move. Finally, I would seed every run and pin the exact package versions, so that each figure can be regenerated exactly.

---

## Interactive Explorer

The study's figures came from standalone scripts, which makes them fixed — asking what happens at a readout error the study never plotted meant editing a constant and re-running. [VQE Explorer](https://github.com/skuzmindev/vqe-web) removes that step: a FastAPI service imports the same experiment scripts and exposes them as JSON, and a Next.js dashboard drives them across nine scenarios — expectation values, parameter landscapes, COBYLA optimisation traces, and measurement histograms. Every sampling route takes an explicit readout error and RNG seed and echoes both back, so any figure the app draws names the settings that produced it and can be regenerated exactly. The scripts remain runnable on their own and stay the single source of truth for their own noise parameters; the web layer reads them rather than reimplementing them.

One constraint shaped the backend more than any other: Qiskit Aer's hardware-calibrated simulators cost roughly 58 MB each and do not release that memory when dropped, so the app builds one per fake backend and shares it across all nine scenarios instead of constructing one per scenario. It runs locally as a research tool.

---

## Acknowledgements

This work was supported in part by a NASA minigrant awarded through the Pennsylvania Space Grant Consortium.
