---
title: CH348 macOS driver
year: 2026
summary: A macOS driver for a chip that turns one USB port into eight serial ports, running all eight flat out without losing a byte.
role: Personal project
period: 2026
tags: [C++, DriverKit, USB, Serial]
links:
  - label: Repository
    href: https://github.com/SpaceBod/ch348-macos-driver
order: 6
---

The CH348 is a chip from WCH that turns one USB connection into eight serial ports. I designed a board around it that sends power and serial to eight devices over a single cable to the computer. WCH's own macOS driver doesn't support the chip, so I wrote one that does.

Each port shows up as an ordinary serial device, so existing tools work without changes. The driver is written in C++ as a DriverKit extension, which means it runs outside the kernel. I worked out the protocol from WCH's Linux drivers and a community one, and an existing macOS driver, [idy/ch348-macos](https://github.com/idy/ch348-macos), showed which DriverKit structure works.

## A chip that never says stop

Most USB devices push back when they're full. The CH348 doesn't. It accepts data about three times faster than its eight ports can send it, and overwrites whatever hasn't gone out yet without reporting an error. Pacing the data is therefore the driver's job, and getting it wrong loses bytes silently.

The chip holds two packets per port and reports back as it works through them. Those reports can arrive early, before the packet in front has left, so the driver compares each one with the time the packet needs on the wire:

```cpp
if (now < startsAt_) {
    loadedEarly_ = true;
    return false;
}
```

If a report comes too soon, the driver waits before it sends the next packet.

I got this wrong at first. An early test suggested the chip could queue 64 KB per port, but it only counted bytes and never checked them. Once I had connected a port's output back to its own input and compared the data, damaged blocks turned up holding bytes from packets further along. The real limit was two packets.

## A clock shared by seven ports

Seven of the eight ports share one clock, which has a slow mode and a fast mode. When the clock changes mode, the other ports end up at the wrong speed, even though the chip confirms the right one. The driver keeps track of the mode and sets closed ports to a speed that suits it, so opening or closing a port at everyday speeds doesn't disturb its neighbours.

Switching modes is still a weak spot. If one of the seven needs the fast mode while others are running slowly, the switch can damage data already on the move, and going back to slow speeds afterwards can cost each of the other ports one message. The first port has its own clock, so a fast device belongs there.

## Testing all eight

For the final tests I looped every port back to itself, so whatever went out had to come back byte for byte. In the longest run, 432 MB crossed all eight ports at once in 109 seconds with no wrong bytes. A single byte goes out and comes back in about 0.3 ms, even while six other ports are sending flat out.

<figure style="margin-block:2em">
<svg viewBox="0 0 560 312" role="img" aria-label="Column chart of combined throughput in each direction, in MB/s, for one to eight ports at 6 Mbaud: 0.55, 1.10, 1.61, 2.11, 2.60, 3.08, 3.53, 3.94. The line rate rises from 0.6 to 4.8." style="width:100%;height:auto;font-family:var(--font-mono)">
<rect x="36" y="4" width="10" height="10" rx="2" style="fill:var(--color-sanguine)"/><text x="52" y="13" text-anchor="start" font-size="12" style="fill:var(--color-muted)">measured</text>
<rect x="136" y="4" width="10" height="10" rx="2" style="fill:var(--color-faint);opacity:.35"/><text x="152" y="13" text-anchor="start" font-size="12" style="fill:var(--color-muted)">line rate</text><text x="556" y="13" text-anchor="end" font-size="12" style="fill:var(--color-muted)">MB/s each way</text>
<line x1="36" y1="256" x2="556" y2="256" style="stroke:var(--color-rule)"/><text x="26" y="260" text-anchor="end" font-size="12" style="fill:var(--color-faint)">0</text>
<line x1="36" y1="214" x2="556" y2="214" style="stroke:var(--color-rule)"/><text x="26" y="218" text-anchor="end" font-size="12" style="fill:var(--color-faint)">1</text>
<line x1="36" y1="172" x2="556" y2="172" style="stroke:var(--color-rule)"/><text x="26" y="176" text-anchor="end" font-size="12" style="fill:var(--color-faint)">2</text>
<line x1="36" y1="130" x2="556" y2="130" style="stroke:var(--color-rule)"/><text x="26" y="134" text-anchor="end" font-size="12" style="fill:var(--color-faint)">3</text>
<line x1="36" y1="88" x2="556" y2="88" style="stroke:var(--color-rule)"/><text x="26" y="92" text-anchor="end" font-size="12" style="fill:var(--color-faint)">4</text>
<line x1="36" y1="46" x2="556" y2="46" style="stroke:var(--color-rule)"/><text x="26" y="50" text-anchor="end" font-size="12" style="fill:var(--color-faint)">5</text>
<g><title>1 port: 0.55 MB/s, 92% of line rate</title><path d="M48.5,256v-22.2q0,-3 3,-3h34q3,0 3,3v22.2z" style="fill:var(--color-faint);opacity:.35"/><path d="M48.5,256v-20.3q0,-3 3,-3h34q3,0 3,3v20.3z" style="fill:var(--color-sanguine)"/><text x="68.5" y="250.732" text-anchor="middle" font-size="12" style="fill:var(--color-ground)">0.55</text></g><text x="68.5" y="276" text-anchor="middle" font-size="12" style="fill:var(--color-muted)">1</text>
<g><title>2 ports: 1.10 MB/s, 92% of line rate</title><path d="M113.5,256v-47.4q0,-3 3,-3h34q3,0 3,3v47.4z" style="fill:var(--color-faint);opacity:.35"/><path d="M113.5,256v-43.1q0,-3 3,-3h34q3,0 3,3v43.1z" style="fill:var(--color-sanguine)"/></g><text x="133.5" y="276" text-anchor="middle" font-size="12" style="fill:var(--color-muted)">2</text>
<g><title>3 ports: 1.61 MB/s, 89% of line rate</title><path d="M178.5,256v-72.6q0,-3 3,-3h34q3,0 3,3v72.6z" style="fill:var(--color-faint);opacity:.35"/><path d="M178.5,256v-64.5q0,-3 3,-3h34q3,0 3,3v64.5z" style="fill:var(--color-sanguine)"/></g><text x="198.5" y="276" text-anchor="middle" font-size="12" style="fill:var(--color-muted)">3</text>
<g><title>4 ports: 2.11 MB/s, 88% of line rate</title><path d="M243.5,256v-97.8q0,-3 3,-3h34q3,0 3,3v97.8z" style="fill:var(--color-faint);opacity:.35"/><path d="M243.5,256v-85.5q0,-3 3,-3h34q3,0 3,3v85.5z" style="fill:var(--color-sanguine)"/></g><text x="263.5" y="276" text-anchor="middle" font-size="12" style="fill:var(--color-muted)">4</text>
<g><title>5 ports: 2.60 MB/s, 87% of line rate</title><path d="M308.5,256v-123.0q0,-3 3,-3h34q3,0 3,3v123.0z" style="fill:var(--color-faint);opacity:.35"/><path d="M308.5,256v-106.4q0,-3 3,-3h34q3,0 3,3v106.4z" style="fill:var(--color-sanguine)"/></g><text x="328.5" y="276" text-anchor="middle" font-size="12" style="fill:var(--color-muted)">5</text>
<g><title>6 ports: 3.08 MB/s, 86% of line rate</title><path d="M373.5,256v-148.2q0,-3 3,-3h34q3,0 3,3v148.2z" style="fill:var(--color-faint);opacity:.35"/><path d="M373.5,256v-126.5q0,-3 3,-3h34q3,0 3,3v126.5z" style="fill:var(--color-sanguine)"/></g><text x="393.5" y="276" text-anchor="middle" font-size="12" style="fill:var(--color-muted)">6</text>
<g><title>7 ports: 3.53 MB/s, 84% of line rate</title><path d="M438.5,256v-173.4q0,-3 3,-3h34q3,0 3,3v173.4z" style="fill:var(--color-faint);opacity:.35"/><path d="M438.5,256v-145.1q0,-3 3,-3h34q3,0 3,3v145.1z" style="fill:var(--color-sanguine)"/></g><text x="458.5" y="276" text-anchor="middle" font-size="12" style="fill:var(--color-muted)">7</text>
<g><title>8 ports: 3.94 MB/s, 82% of line rate</title><path d="M503.5,256v-198.6q0,-3 3,-3h34q3,0 3,3v198.6z" style="fill:var(--color-faint);opacity:.35"/><path d="M503.5,256v-162.6q0,-3 3,-3h34q3,0 3,3v162.6z" style="fill:var(--color-sanguine)"/><text x="523.5" y="108.394" text-anchor="middle" font-size="12" style="fill:var(--color-ground)">3.94</text></g><text x="523.5" y="276" text-anchor="middle" font-size="12" style="fill:var(--color-muted)">8</text>
<text x="296" y="300" text-anchor="middle" font-size="12" style="fill:var(--color-muted)">ports running at 6 Mbaud</text>
</svg>
</figure>

One port reaches 92% of the line rate and eight reach 82% each. The chip pauses briefly between packets, and the pauses grow as more ports run. That costs time but not data. At 115200 baud, a far more common speed, all eight ports reach over 99%.

## Sleeping mid-stream

When the Mac goes to sleep, the driver stops taking new data, lets the chip send what it's holding and sets its unfinished USB transfers aside. On waking, it sets up the clock and every port again, then carries on where it left off, so programs don't have to reopen their ports.

The hard part was knowing when the chip was ready again. While it works through its settings it also reports that its ports are empty, and sending on one of those reports overfills it and swaps bytes. Waiting a fixed 2 ms wasn't enough. Now the driver asks each open port for its status and sends nothing until they've all answered.

It has passed 28 simulated sleeps and one real one of 16 seconds, all with eight ports busy and no wrong bytes.

## What's left

The driver uses 24% of one CPU core with eight ports running, above the 15% I was aiming for. Oddly, four ports use more, at 39%, and I don't know why yet. It also has code for two four-port chips from the same family, the CH344 and CH9344, but I haven't had either to test on. I also still need to test a longer sleep, where the Mac may cut power to the board.
