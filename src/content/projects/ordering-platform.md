---
title: Ordering platform
year: 2024
summary: The ordering, payment and loyalty system behind KAIKAKU's robotic restaurant, and how each order reached the robot.
role: Lead software engineer
where: KAIKAKU
period: 2024 – 2026
tags: [Azure Functions, TypeScript, React Native, Postgres]
order: 5
---

KAIKAKU ran Common Room, a London restaurant where [Fusion](/projects/fusion) made the bowls and which turned over about £1m a year. I led the software that took its orders and payments and delivered them to the robot.

## Kiosks

Customers ordered at self-service kiosks: React Native apps on tablets, each with a card terminal beside it. I moved the kiosk off the old backend and onto a new serverless one, and added the loyalty and promotions features. Orders also arrived through the restaurant's POS and a mobile ordering app.

Every bowl could be customised, with customers changing portion sizes and adding or swapping ingredients. I built a menu catalogue that tracks the macros of every ingredient, so the kiosk shows how each edit changes the bowl's macros in real time.

![Self-service kiosks at Common Room, each tablet beside its card terminal](ordering-platform/kiosks.webp)

## Serverless backend

The backend is a set of Azure Function apps written in TypeScript, with Postgres for data, Redis caching the catalogue and payment status, and Web PubSub pushing live updates to the kiosks. Incoming POS webhooks are verified with HMAC and published to Event Grid, which routes each one to the functions for that integration. The kiosk, the functions, the dashboards and the robot all share a single package of zod schemas, so they agree on what a product, recipe or order looks like.

The same backend also stored each robot's settings, including versioned dispenser parameters and production and staging firmware channels for the line's update system to pull from.

## From order to robot

```
POS webhook
  ▼
HMAC check
  ▼
Event Grid
  ▼
order functions ──▶ Web PubSub ──▶ kiosks
  ▼
Service Bus "orders" topic
  ▼
one subscription per location
  ▼
Fusion (ROS 2)
```

Accepted orders go onto a Service Bus topic. Each location gets its own subscription, created automatically, so a robot only ever receives orders for its own restaurant. On the robot, a ROS 2 node reads that subscription and turns each order into steps for the line.

## What was hard

Payments need higher uptime than anything else in a restaurant. If they go down, no orders come in, so the backend had to be robust above all else.

POS systems are chatty. A single round of menu edits arrives as a stream of webhooks, so rather than syncing each one, Durable Functions gather the burst, wait for it to go quiet and then run a single sync. Orders and refunds are handled the same way.

Custom orders added another layer. The robot thinks in grams of each ingredient, not menu items, so for one of the POS systems, every order, edits included, was resolved through the recipes into gram amounts before it reached the robot.

Several merchants share one database, so their data had to stay separate even if a query in application code got it wrong. Row-level security in Postgres ensures each request can only see data belonging to the merchant it's acting for.

## Loyalty

I built the loyalty system. Customers sign up with their phone number on a small web app, which creates or finds their POS loyalty account and issues a signed Apple Wallet or Google Wallet pass. At the kiosk, scanning the pass's QR code logs them in, applies promotions and redeems points.

## Operations dashboard

I also built parts of the dashboard the team used to run the restaurant and the robot, including robot configuration, dispense analysis with weight charts and bowl photos, and recipe costing.
