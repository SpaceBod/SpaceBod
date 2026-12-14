---
title: Traysense event detection
year: 2026
summary: Turning four load cells under a food tray into a record of the portions served. Signal processing, change-point detection and firmware for KAIKAKU's smart tray.
role: Analysis and firmware
where: KAIKAKU
period: 2026
tags: [Python, NumPy, Signal processing, ESP32]
order: 7
---

Traysense is a force plate that sits beneath a standard catering tray on a food counter. Four load cells, one in each corner, report weight five times a second, and a row of plates along the counter shows how much of each ingredient is being served. It was piloted with Tortilla and The Salad Project.

I worked on both the analysis and the firmware. On the analysis side, that meant checking and correcting the existing pipeline, speeding it up and bringing in new methods.

## Cleaning the signal

Load-cell data from a working kitchen is noisy, and a utensil set down on the tray looks a lot like a portion being taken. I settled on a median filter followed by a Savitzky-Golay filter, which smooths the signal while keeping edges sharp. The parameters came from a grid search that scored each pair on noise against smoothness. A moving average was ruled out because it turns clean steps into ramps, and steps were exactly what we were looking for. Noise fell by about half.

![PELT stable and active regions for 25 median and Savitzky-Golay filter combinations over the same eight minutes of service](traysense/filter-grid.webp)

## Finding the steps

Every portion served shows up as a step down in weight. To find those steps I used PELT, a change-point algorithm that locates the optimal set of breakpoints in roughly linear time. The library we started with, ruptures, was too slow, so I wrote my own in NumPy. Prefix sums make the cost of any segment O(1), and pruning discards candidates that can never win. Here's a simplified version:

```python
def pelt(x, penalty):
    n = len(x)
    s1 = np.concatenate(([0.0], np.cumsum(x)))
    s2 = np.concatenate(([0.0], np.cumsum(x * x)))

    def cost(a, b):
        return s2[b] - s2[a] - (s1[b] - s1[a]) ** 2 / (b - a)

    best = np.empty(n + 1)
    best[0] = -penalty
    prev = np.zeros(n + 1, dtype=int)
    keep = [0]
    for t in range(1, n + 1):
        totals = [best[s] + cost(s, t) + penalty for s in keep]
        i = int(np.argmin(totals))
        best[t], prev[t] = totals[i], keep[i]
        keep = [s for s, v in zip(keep, totals) if v - penalty <= best[t]] + [t]

    breaks, t = [], n
    while t > 0:
        breaks.append(t)
        t = prev[t]
    return breaks[::-1]
```

Mine ran 100 to 300 times faster than ruptures. Running it on a 1 Hz copy of the signal and mapping the breakpoints back to full resolution made a full day of service quick to process.

## From steps to events

The stable stretches between change points become levels, and the difference between neighbouring levels becomes an event. The centre of mass across the four corners shows where on the tray the event happened, which ties it to an ingredient.

To check all of this against reality, I built tools for labelling overhead video of the counter. OpenCV motion detection proposes candidate events, and a small PyQt player lets you step through and correct them. The result was 747 hand-labelled events across six classes to validate against.

I also tried neural networks for detection, but dropped them because the statistical approach worked better.

Separately, I ported the production classifier from Python to TypeScript, matched its output to the NumPy version, and built a tuning app around it using React, Plotly and Postgres.

## Firmware

Each tray runs on an ESP32-S3, with a 24-bit ADC for every load cell. I helped write the firmware and its calibration tooling: calibration data stored on the device, a serial command interface, live readings over Bluetooth, and a desktop app that finds the board over USB and charts its data in real time. I also moved the trays onto a TLS-secured, authenticated MQTT broker, which supported the product's cybersecurity assessment for CE marking, and set up CI to build versioned firmware releases.
