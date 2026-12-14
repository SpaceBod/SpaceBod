---
title: ARK Talos
year: 2026
summary: A robot cell that takes frozen meals from a freezer, cooks them and puts them out for collection. I led the team that rebuilt it at REEF.
role: Lead robotics engineer
where: REEF
period: 2026 – now
tags: [ROS 2, C++, MoveIt, React Native]
order: 1
---

ARK is a robot cell that serves frozen meals. A UR5e arm with a vacuum gripper picks a meal from the freezer, cooks it in a combi oven, checks it with a thermal camera and sets it out for collection.

When I took ARK over, a version of it already existed. I led the team that rebuilt it from the ground up on a new software stack, and led the effort toward CE marking.

## How it's put together

The cell runs ROS 2 in a single container on a computer beside the robot, split into packages for motion, the gripper, vision, trajectory planning and shared interfaces. A behaviour tree drives orders, stock scans and recovery. Only one node may move the arm, and every move it makes is checked against a single set of speed limits. Nodes respond to events rather than polling, and no software path can clear a safety stop.

Staff run the cell from a React Native tablet app I built, which handles jobs and reports.

## Getting the arm ready

An industrial arm can be switched on without being ready. The driver may be running while the arm is unpowered, braked, in local mode or loaded with the wrong program. I wrote a readiness check that works through those states in order and fixes whatever it safely can, powering the arm, releasing the brakes and restarting the control program after a reboot. A safety stop is the one thing it won't touch. It waits for a person instead.

## Planning motion

Most of the arm's moves run between fixed stations, so they're planned in advance. I wrote the planner in C++, using MoveIt as a library alongside analytic inverse kinematics. It searches Cartesian space with A*, routes around obstacles, smooths the path and then times each segment on its own. That last step lets the arm move briskly when it's empty and gently when it's carrying someone's dinner.

## Stock and the cloud

Stock lives in SQLite on the cell and is used first in, first out. Everything the cell does is written to a local event log, then uploaded in batches to [Atlas](/projects/atlas), REEF's cloud console, which in return supplies the cell's menu and freezer stations. Errors and safety events are sent immediately and everything else every few minutes, and each event is validated against a JSON schema before it leaves the cell.

## Running unattended

A kitchen robot has to ride out power cuts and network drops with nobody at a keyboard. After a power cycle, the arm reconnects on its own, backing off between attempts. Device rules are mounted from the host, so the container always sees the same hardware under the same names. The event log is rate-limited and capped in size, so a misbehaving component can't flood it and fill the disk. And because every order and item carries a fixed ID, a retried upload never turns into a second order.

## CE marking

The core of the CE marking work was the technical file, which I drafted. That meant making sure every hazard in the risk assessment had a mitigation and evidence to back it up, tracing each of the cell's safety functions to the code that implements it, and pulling together the standards the file draws on.
