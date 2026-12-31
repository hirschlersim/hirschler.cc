---
title: DC Motor Control
summary: Modeling a DC motor in MATLAB and Simulink with a physical and a black-box model, then designing a PI controller for it.
tags: [MATLAB, Simulink, System identification, PI control]
cover: ./cover.png
coverAlt: Controller performance plot. The response rises to the 5 V reference, dips at a load disturbance at 0.2 s and returns to the reference.
repo: hirschlersim/DC-Motor-Controll
featured: true
order: 4
draft: false
---

This project models and controls a DC motor using MATLAB and Simulink. It compares two approaches to system modeling and evaluates the performance of a PI controller.

## Results

![Step response: measurements, white-box model and black-box model lie close together and settle at about 4 V.](./models.png)

The physical (white-box) model and the identified PT-1 (black-box) model both track the measured step response closely. The tuned PI controller rejects a step load disturbance at t = 0.2 s and returns to the reference within roughly 0.1 s, as the plot at the top shows.

## Approach

- **Physical model:** a first-principles model in Simulink that captures voltage, current, torque and speed.
- **Black-box model (PT-1):** system identification with a first-order transfer function. The parameters are optimized with `fminsearch` on the integrated absolute error.
- **Controller design:** a PI controller, designed and tuned for the physical model.

The project shows one possible workflow from model development to controller design. The repository includes the recorded step-response data and unit tests for the PT-1 model and the cost function.

It runs in MATLAB R2018a or newer with Simulink, without additional toolboxes.
