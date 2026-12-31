---
title: Oscilab
summary: A real-time oscilloscope and data-acquisition app in Python and Qt that streams any source into live plots, spectrograms and HDF5 recordings.
tags: [Python, PyQt6, pyqtgraph, DSP, Data acquisition]
cover: ./cover.png
coverAlt: Oscilab window with two noisy sine signals in a live scope plot above a spectrogram with two bright frequency lines.
repo: hirschlersim/Oscilab
featured: true
order: 1
draft: false
---

Oscilab streams any source (a serial port, UDP packets, your phone's sensors, a game controller) into live plots, with a scope's trigger, spectrograms and recording to HDF5. It is built with PyQt6 and pyqtgraph, and started as a way to explore real-time DSP visualization and signal-chain architecture in Python.

[Watch the demo on GitHub](https://github.com/hirschlersim/Oscilab/blob/main/docs/demo.gif)

## Features

- **Trigger:** as on an NI digitizer, with edge, hysteresis, window or immediate mode, DC/AC coupling, holdoff and delay, plus Run, Single, Stop, Force and Autoset.
- **Time-series plots:** multi-signal and auto-scrolling, with peak-preserving downsampling for large buffers and two-cursor measurement.
- **Live spectrograms:** computed incrementally, so only new samples are transformed on each tick instead of the whole rolling buffer.
- **More views:** logic lanes for on/off signals, XY plots and histograms.
- **Per-signal controls:** IIR filtering, offset and gain, units, live metrics, and math between two signals.
- **Recording and replay:** every sample of every signal goes to HDF5, not just what is still in the buffers, and recordings can be played back.

## Architecture

- **Pluggable data producers:** background `QThread`-based producers with a synchronous or `asyncio` base class. An error stops only the producer that hit it.
- **Included sources:** a synthetic signal generator, CSV replay, an Xbox controller, phone sensors via the Sensor Logger app and samples over UDP, plus templates for serial and `asyncio` sources.
- **A ring buffer per signal:** a thread-safe, pre-allocated numpy circular buffer, read as one array on every refresh.

The design is described in [How it works](https://github.com/hirschlersim/Oscilab/blob/main/docs/how-it-works.md).

## Using it from code

```python
from oscilab import Oscilab, SyntheticProducer

scope = Oscilab()

# Each producer registers its own signals, one per channel, at its own fs
scope.attach_producer(SyntheticProducer(fs=100, freq=5.0), "channel-1", units="V")

scope.add_timeseries_plot("Sensors")
scope.link(plot="Sensors", label="channel-1")

scope.run()  # shows the window; blocks until it's closed
```

## Quality

The code is fully type-annotated and checked strictly with mypy. Tests run headless, and CI runs them with ruff and mypy on every push and pull request. It fails below 90 % coverage and publishes the [API reference](https://hirschlersim.github.io/Oscilab/).

Oscilab is developed and tested on Windows. It should also run on Linux and macOS, but that is untested.

## How this was built

Oscilab was built with an AI coding assistant, Claude (Anthropic).

- **Me:** the software design and the direction of the project, reviewing the code with a final proofread, testing, and the final validation on real hardware.
- **Claude:** writing the code, to that design.
