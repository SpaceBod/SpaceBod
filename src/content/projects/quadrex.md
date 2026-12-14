---
title: QuadREX
year: 2024
summary: A low-cost quadruped for search and rescue, built from scratch at university, from the chassis and electronics to the ROS 2 software.
role: Final-year project
where: Imperial College London
period: 2024
tags: [ROS 2, SLAM, PyBullet, Computer vision]
cover: quadrex.png
links:
  - label: Repository
    href: https://github.com/SpaceBod/QuadREX
order: 8
---

QuadREX is a low-cost quadruped for search and rescue, designed to be deployed in numbers across a disaster site or other hazardous area. Each robot maps its surroundings, looks for people and talks to anyone it finds, collecting basic medical details for the rescue team. That brief set the constraints: every robot had to be low-cost and able to work on its own. It's also built from field-replaceable units, so a broken leg or electronics module can be swapped on site rather than sending the whole robot back to a workshop.

I built it end to end as my final-year project at Imperial, from the 3D-printed chassis and electronics to the software. IBM also selected me as a student representative to present at TechXChange, its annual conference in Las Vegas.

## Walking

Twelve servos drive four legs. I wrote the gait planner and kinematics myself, developing them in PyBullet against a model of the robot before running them on the hardware. The gait is a trot. Each foot traces a Bézier curve through the air during its swing phase and a shallow arc along the ground during stance, both scaled by the commanded speed and rotated to the direction of travel. Inverse kinematics then converts each foot position into joint angles. Low-cost servos are never perfectly centred, so I also wrote a calibration tool that stores an offset for every joint.

The robot can be driven with a gamepad too, switching between walking and a mode that tilts the body in roll, pitch and yaw while the feet stay planted.

## Mapping and exploring

On the robot, a 2D LiDAR feeds Cartographer for SLAM, and Nav2 handles navigation. For exploring without a map, I built frontier exploration in a grid simulator. A frontier is the boundary between mapped and unmapped space. A wavefront search spreading out from the robot finds the nearest reachable frontier, A* plans a path to it, and the process repeats until there's nothing left to map.

## Finding people

An OAK-D Lite depth camera runs MobileNet on board and tracks each person it sees. A single detection isn't enough to send the robot anywhere: a person has to be tracked across five frames before their position counts. The confirmed position is then converted from the camera's view into world coordinates using the robot's current pose and sent to Nav2 as a goal, and the robot walks over.

## Talking to them

The robot listens for one of two wake words, "Hey Rex" or "Help me". An IBM Watson assistant then asks the person for their name, age and symptoms, how severe they are and when they began. Speech-to-text and text-to-speech run through cloud services, with common phrases cached as audio files so the robot can reply without delay. The answers go to a web dashboard, letting a rescue team see who has been found, and what they need, before they arrive.
