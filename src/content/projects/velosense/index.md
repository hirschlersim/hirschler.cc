---
title: Velo Sense
summary: Can a phone in the jersey pocket tell which bike setup is more comfortable? Road vibration, compared by spectrum and ISO comfort scores.
tags: [Python, Signal processing, FFT, ISO 2631, Measurement]
cover: ./cover.png
coverAlt: Acceleration over time for one ride. The streamed signal at the top has long gaps, the phone's own recording below is complete.
repo: hirschlersim/VeloSense
featured: true
order: 3
draft: false
---

## Why

Comfort is one of the main reasons to pick a frame, a tyre or a tyre pressure, yet nobody measures it. Bike reviews describe it in words, so two reviews, or two bikes, can't be compared.

Everybody carries a phone, and its accelerometer samples fast enough for road vibration: a Pixel 8a delivers about 460 Hz. Velo Sense records the vibration while riding and scores it with the ISO standards for human vibration, ISO 2631-1 for the whole body and ISO 5349-1 for hand and arm.

## Repairing the data

The phone streams over Wi-Fi to a laptop, but it often stopped sending for multiple seconds. The four test runs lost between 29 % and 74 % of their data.

The fix is the phone's own recording. Velo Sense finds every streamed run in it by cross-correlation of the acceleration norm, leaving out the gaps, and saves the matching part without gaps. The correlation was at least 0.994 for all four runs, and the phone's timestamps confirm every position to within 2 ms, less than one sample.

![Test 2 as streamed, with long gaps, and as cut from the phone's own recording, complete.](./stream-vs-master.png)

The gaps change the result. Over the same 116 s, the streamed file gives a whole-body score (Wk) of 1.24 m/s² instead of 1.65 m/s², 25 % too low.

## Result: in the jersey pocket the phone can't compare comfort

The test used the same bike at 3.0 bar and 5.0 bar, front and rear, with the phone in the jersey pocket. From each run, a riding section of 12 to 15 s is compared.

| Run | Pressure | Wk (whole body) | RMS 1–20 Hz | RMS 20–230 Hz |
|---|---|---|---|---|
| Test 1 | 3.0 bar | 2.14 m/s² | 2.35 m/s² | 1.05 m/s² |
| Test 2 | 3.0 bar | 2.95 m/s² | 3.26 m/s² | 1.64 m/s² |
| Test 10 | 5.0 bar | 3.31 m/s² | 3.37 m/s² | 2.40 m/s² |
| Test 20 | 5.0 bar | 3.19 m/s² | 3.18 m/s² | 2.45 m/s² |

![Averaged FFT of the four runs from 0 to 230 Hz.](./pocket-fft.png)

![ISO scores of the four runs.](./pocket-iso-bands.png)

- **The comfort score doesn't separate the pressures.** The two 3 bar runs alone differ by 38 %, more than the 28 % between the pressure means.
- **The difference is too large to come from the tyres.** A simulation with plausible but made-up parameters predicts only 2 to 12 %. Something else changed between the runs, such as the speed, which wasn't logged.
- **Above 20 Hz the spectra do separate.** Both 5 bar runs carry more vibration there, 5.1 dB on average. But this range hardly counts for comfort, and without the speed it can't be pinned on the tyres yet.

To compare bikes, the phone has to sit on the bike (stem or seatpost), with the speed logged and several runs per setup on the same stretch of road.

## Outlook

With usable frequency responses, a physical model of rider and bike could be fitted to the measurements: a base-excited two-mass chain for each wheel path. The [README](https://github.com/hirschlersim/VeloSense#physical-riderbike-model-outlook) derives the model, its state-space form and the parameter fit.

The four test rides are included in the repository, so the analysis runs right after cloning.
