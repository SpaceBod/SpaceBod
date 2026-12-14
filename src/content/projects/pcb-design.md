---
title: PCB design
year: 2024
summary: Modular controller boards for KAIKAKU's robots, field-oriented stepper drivers in my own time, and contract work on high-current power regulators.
role: PCB designer
where: KAIKAKU and freelance
period: 2024 – now
tags: [PCB design, ESP32-S3, Motor control, Power electronics]
order: 6
---

Most of my PCB work has been for the robots at KAIKAKU, with personal projects and contract work alongside. I design in EasyEDA Pro.

## A modular controller

The electronics on [Fusion](/projects/fusion) are built around one idea: a core controller with plug-in expansion boards. The mainboard carries an ESP32-S3 and two expansion slots, each exposing analog and digital pins, a dedicated UART and shared I2C and SPI buses. The expansion boards do the machine-specific work, with DC motor drivers, stepper drivers and load-cell amplifiers. A dispenser and a conveyor use the same mainboard with different boards plugged in.

![The mainboard, with its two expansion slots](pcb-design/mainboard.webp)

Building one controller in volume, instead of a different board for every machine, keeps part costs down. It also keeps the system flexible, because a new machine is mostly a new combination of existing boards. The firmware is built the same way, from reusable pieces.

![Stepper motor driver expansion board](pcb-design/stepper-driver.webp)
![Four-channel load-cell ADC expansion board](pcb-design/load-cell-adc.webp)

## Design iterations

I worked on several iterations of the mainboard and the expansion boards, solving problems as they came up. The motor drivers gained inrush current limiting, so the surge when a driver powers up doesn't upset the rest of the system. I also designed a custom serial multiplexer hub that links the controllers to their host and distributes power to every board.

![Serial hub board](pcb-design/serial-hub.webp)

The most recent board is an ESP32-S3 controller with 100 Mbps Ethernet, built for Fusion's move to a native Ethernet stack.

## Field-oriented control

In my own time I've been designing stepper motor drivers that use field-oriented control (FOC), building on SimpleFOC. A typical stepper driver runs open loop. It pushes a fixed current through the coils for every step and assumes the motor keeps up, so the motor runs hot even when it's holding still, makes noise, and can lose steps under load without anyone knowing.

FOC reads the rotor's position from an encoder and steers the current so the coils' magnetic field always sits at right angles to the rotor's, where it produces the most torque. The motor only draws the current the load actually needs, so it runs cooler, quieter and more efficiently, and because the loop is closed, it can't lose position without the controller noticing.

## Power electronics

I've also taken on contract design work for high-current power regulators built to MIL-STD requirements.
