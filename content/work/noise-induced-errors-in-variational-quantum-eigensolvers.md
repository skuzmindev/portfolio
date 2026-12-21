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
authors:
  - Serhii Kuzmin
  - Tristan D. Mineo
  - Juan D. Serna
conference: Celebration of Student Scholars - University of Scranton
---

## Reflection

The poster is what I presented at the Celebration of Student Scholars in May 2026. Looking back at it in December, I found that some of my initial analysis had flaws. The data itself holds up. I reran every experiment from the poster, and all eight leakage percentages came back within one error bar. However, a few of the things I said about that data were wrong or went too far. I kept the poster as I presented it, with two small fixes: the sign of _H_ in the Figure 1 caption and a ZIP code. The corrections are below as errata.

## Interactive Explorer

The figures on the poster came from standalone scripts. If I wanted to see a readout error I never plotted, I had to edit a constant and run the script again. [VQE Explorer](https://github.com/skuzmindev/vqe-web) removes that step. It is a Streamlit dashboard that calls the same experiment scripts directly, across nine scenarios: six single-qubit Hamiltonians and three two-qubit ones, including _Z ⊗ Z_ and the Heisenberg model. For each one I can run VQE, sweep the parameter landscape and draw measurement histograms with a readout error from 0 to 25%.

Every run is seeded, and the seed is shown under the histogram, so any figure can be regenerated exactly. The scripts still run on their own and keep their own noise parameters. The dashboard imports them directly, so the app always matches the scripts.

One constraint shaped it more than anything else. A simulator built from FakeSherbrooke takes about 58 MB, and Qiskit Aer does not give that memory back. So the app builds one per fake device and shares it across all nine scenarios. It runs locally as a research tool.

## Errata

### 1. The noise model was more than depolarizing

The poster calls the synthetic model "depolarizing". It actually had three errors: depolarizing and thermal relaxation errors on the gates, plus the readout error I was varying. Also, the readout error does almost all of the work. On one qubit the gates add a fixed 0.55 percentage points of leakage, and the rest is the readout setting itself. That is 91% of the leakage at 5% readout error and 98% at 20%. So the rising curve on the poster mostly shows the readout error I put in coming back out.

### 2. The hardware comparison was not fair

On the poster I compared the noise model with FakeManilaV2 and FakeSherbrooke and read the gap as real hardware being more stable. However, the calibrated backends do not take the readout error rate as an input. They use a fixed snapshot of the device. On the qubit my circuit ran on, FakeManilaV2 has about 1.4% readout error, and FakeSherbrooke is below 1% on both qubits I used. That is why their bars stay flat across all four figures. The range from 5% to 20% was a stress test, several times harsher than those devices. My conclusions about rising error rates hold for the noise model only.

### 3. The two-qubit system has two ground states

I scored the two-qubit system by one state, |10⟩, the state the optimiser landed on. However, _H = Z ⊗ Z_ has two ground states, |01⟩ and |10⟩, and both have energy −1. A double bit flip turns |10⟩ into |01⟩, which is still a correct answer. Counting only |10⟩ made the noise look worse than it was. At 20% readout error, |10⟩ alone falls to 0.62, while the two together fall to 0.67.

Which of the two the optimiser finds also depends on the SciPy version. With SciPy 1.15 it lands on |10⟩, which matches the poster. With 1.16 it lands on an even mix of both. The sum of the two stays the same, so that is the number I should have reported.

### 4. I did not look at the energy

The poster showed the wrong-state probability going up with the error rate. However, VQE is about the energy, and the poster never reported it. A symmetric readout error _p_ scales every Z-type expectation value by (1 − 2*p*) per qubit. At 20% readout error the one-qubit energy reads −0.59 and the two-qubit energy reads −0.34, instead of −1. More shots shrink the error bars, but the gap stays.
