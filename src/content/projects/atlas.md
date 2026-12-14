---
title: Atlas
year: 2026
summary: One web console for configuring and monitoring REEF's robot cells, with the cloud backend behind it on AWS.
role: Lead robotics engineer
where: REEF
period: 2026
tags: [AWS, TypeScript, React, Postgres]
order: 2
---

Atlas is the web console for REEF's robot cells, which I designed and built. Before it existed, each project had its own dashboard and each cell's setup was hard-coded. Atlas brings configuration, events and orders for every cell into one place, and the cells now pull their setup from it.

## Stack

The console is a React app with a 3D view of the cell. Behind it sit an API on AWS Lambda, a Postgres database and infrastructure defined as code with AWS CDK. Every request and response type is declared once, as a zod schema in a shared package, and the API spec is generated from those schemas. Because the console, the backend and the software on every cell all depend on that single definition, a field renamed in one place but not the others fails as a type error at build time, not as a broken robot on site.

<img class="only-dark" src="atlas/cell-dark.webp" alt="Atlas's 3D view of a cell, with the arm, freezers, ovens, thermal check and drop-off point" loading="lazy">

<img class="only-light" src="atlas/cell-light.webp" alt="Atlas's 3D view of a cell, with the arm, freezers, ovens, thermal check and drop-off point" loading="lazy">

## How robots sign in

Every cell has its own certificate, which it exchanges through AWS IoT for short-lived credentials and then uses to sign its API calls. The access policy is bound to the cell's identity, so a cell can only ever read its own deployment. Adding a new cell comes down to running a provisioning script, which also handles certificate rotation and revocation. Staff sign in with their Google accounts.

## Config and events

Cells download their config only when it has changed. Events from each cell's local log arrive in batches and are stored in Postgres, and the console surfaces them on an events and alarms page where staff can acknowledge alarms.

The console also includes editors for cell templates, camera calibration targets and camera models, as well as the menu, orders and freezer stations.

## Deploying safely

The stacks that hold data, such as the database, are set to retain their resources and are deployed by hand, so a bad deploy can't wipe stored data. Schema changes go through versioned migrations.
