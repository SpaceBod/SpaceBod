---
title: Fusion
year: 2024
summary: A robotic line that assembles restaurant bowls, up to 360 an hour. I led the software at KAIKAKU, from the firmware up to the cloud.
role: Lead software engineer
where: KAIKAKU
period: 2024 – 2026
tags: [ROS 2, ESP32, FreeRTOS, Protobuf]
order: 4
---

Fusion builds bowls. Each bowl drops onto a conveyor, passes stations that add solid ingredients by weight and then sauces, and is lifted out at the end, ready to serve. The latest robot makes up to 360 bowls an hour in the footprint of a small café. It ran at Common Room, KAIKAKU's own restaurant in London, and in an on-site pilot at Honi Poke. The [ordering platform](/projects/ordering-platform) page covers how orders reached it.

I joined in August 2024 as lead software engineer, responsible for the firmware, the robot software, the cloud and the ordering apps, and I contributed to the design of the controller boards.

The line's software went through three versions during my time there. The first connected the microcontrollers over Wi-Fi using MQTT and micro-ROS. For the second, the serial version, I moved every device onto wired serial links running a protocol I designed. The third, the Ethernet version, put the microcontrollers on a native Ethernet stack.

## A line made of stations

In the serial version, each station had its own Raspberry Pi running ROS 2 to drive that station's microcontrollers. A central Pi coordinated them all, sending each station its steps for every order and keeping track of every bowl and device. Stations could be added, removed or swapped without touching the rest of the line. Each one was also split into substations, so two bowls could pass through at once, which raised throughput.

<img class="line-art" src="/images/fusion-station-spin.webp" alt="Line drawing of a Fusion station turning through a full rotation" width="720" height="697">

The hard part was state. Every Pi held its own view of orders, bowls and devices, and those views had to stay in agreement, even when a station faulted halfway through an order and had to recover without losing the bowl.

## The serial protocol

Every device spoke the same compact, framed protocol:

```
0xAA | LEN | protobuf payload (up to 255 bytes) | XOR checksum | 0x55
```

Each payload was a single protobuf message carrying commands and responses for every type of device, along with heartbeats, weight readings and firmware updates. On the host, a bridge exposed each serial port as ROS 2 topics, so the rest of the stack never had to deal with raw bytes. One host drove eight serial ports through an octal USB UART, which took a customised Linux kernel driver to give each port a stable name.

## Firmware

The microcontrollers are ESP32-S3s running FreeRTOS on a controller board with two expansion slots. The firmware is assembled from small, reusable tasks for DC motors, steppers, load cells, distance sensors and beam breaks. Each machine is simply a combination of those tasks, so adding a new one is mostly configuration. CI builds all six device types on every push.

The load cells are read through a 24-bit ADC and calibrated per board. To get boards through production, I wrote test-bench firmware and two small tools: a PyQt app for calibrating load cells, and a Flutter app that drives a dispenser over Bluetooth and displays motor and dispense statistics.

## Dispensing by weight

Dispensing solids by weight took the most work, and I wrote the control algorithms for it. Food rarely flows evenly, and a load cell on a moving machine is noisy.

Part of the fix was mechanical. The original paddle had stepped blades, so food came out in clumps with each step. I designed a new paddle with a helical profile, and it made dispensing far more consistent. Food now comes out in a continuous stream rather than in clumps, and a steady flow is much easier to stop on target.

<img class="narrow" src="fusion/helical-paddle.webp" alt="The helical dispenser paddle" loading="lazy">

On the control side, two Kalman filters run on the same load-cell reading: a fast one that decides when to stop, and a smoother one for planning the paddle's speed. Both are told how much food should have landed since the last reading, which takes out most of the lag a filter normally adds.

The controller also learns how many grams come out per degree of paddle rotation, updating the figure as it goes, so it adapts to whichever ingredient is loaded. That figure converts the grams still to dispense into degrees still to turn, and the paddle's speed limit follows from a braking-distance equation:

```
v = √( v_fine² + 2 · a · degrees_left )
```

Put simply, the paddle never turns faster than it can slow down from in time, where `a` is its deceleration limit and `v_fine` is the slow speed it finishes at. A dispense moves through four stages (accelerate, coast, slow down, fine) and stops a few grams short of the target, allowing for food that's still falling.

## Logging every order

Every order left a complete record in the cloud. The line logged each order, what every station did with it, the weight readings from every dispense and a photo of the finished bowl, all written to Postgres through the cloud backend. That meant any bowl could be taken apart afterwards: which station added what, when each step happened and how close each ingredient came to its target weight.

The operations dashboard was built on that data, with charts of dispense weights, bowl-mass accuracy and throughput, so tuning a dispenser started from real numbers.

## Firmware updates

In the serial version, firmware updates travelled over the same bus as everything else. A ROS 2 action selected the devices, fetched the release from the cloud via a signed download link and streamed the image to each board in acknowledged chunks, retrying where needed. On each board, a small bootloader task wrote the image to the spare partition and restarted. The whole line, more than 32 microcontrollers, updated reliably in under five seconds, half the time of the flasher it replaced.

## One Pi for the whole line

For the Ethernet version, I moved the microcontrollers onto a native Ethernet stack, all connected to a single Pi. With no station computers to keep in sync, state lives in one place, a new line is quicker to bring up, and adding devices is simpler.
