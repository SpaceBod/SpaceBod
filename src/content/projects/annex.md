---
title: Annex
year: 2026
summary: A local app for writing the technical file a machine needs for CE and UKCA marking. The file lives in git, and Claude can help write it, with every quote it cites checked against the source PDF.
role: Personal project
period: 2026
tags: [TypeScript, React, MCP, SQLite]
links:
  - label: Repository
    href: https://github.com/SpaceBod/annex
cover: annex.webp
order: 3
---

Annex is a local app for writing the technical file behind a CE or UKCA mark. A machine needs that mark before it can be sold in the EU or the UK, and the file is the case for it: the risk assessment, each essential requirement and how the machine meets it, the standards applied, the test reports, and the declaration of conformity someone signs at the end.

I started it while drafting the technical file for [ARK](/projects/ark-talos). The requirements are split between a regulation, dozens of standards you buy one at a time, and guidance that assumes you've done this before. Most teams keep the file in Word documents and a spreadsheet, and then it's hard to say how close they are to signing, or which test reports a design change has just made out of date. Annex links all of it together so those questions have answers.

The screenshots are from a demo project for a made-up humanoid robot cell. The one at the top is the whole app: the sidebar walks through the file in the order you build it, from the machine and its parts to the chapters, with ways to explore the links and the reference library below. The ones further down are close-ups. The code is [on GitHub](https://github.com/SpaceBod/annex), and `pnpm annex demo` opens the same project.

## The file format

Each hazard, measure, requirement, component and piece of evidence is a Markdown file with YAML front matter, or a row in a CSV catalogue, and items link to each other by id. A technical file has to be kept for ten years, and plain text will still open then. Changes go through pull requests, and a reviewed pull request counts as the approval. AI agents can draft items and check them, but they can't approve anything.

Each law is described in a small definition file. Regulation (EU) 2023/1230, the GB machinery regulations and the Low Voltage, EMC and Radio Equipment Directives are already defined, so one file can cover a machine under several of them. The risk scoring scheme is configurable, and Annex warns when a high risk has been reduced only by a warning in the manual.

## The home screen

The home screen says whether the declaration can be signed yet. Below that, everything in the way is grouped into fix-lists, such as stale evidence, requirements nothing addresses, risk still over the limit and blocking tasks. Starting a list opens each item in turn with the fix ready.

![Close-up of the home screen: not ready to sign the declaration, the next fix, the first fix-lists and progress bars for each part of the file](annex/home.webp)

## Tracing a requirement

From any item you can follow the chain from the essential requirement through the hazard, measures and components to the test report that proves it, and see where it breaks. The "If it changes" tab goes the other way and lists everything a change would make suspect. Swap a part, and it shows which test reports need another look.

![Close-up of trace and impact for a hazard, with counts for each step of the chain, a warning that one item along it has open issues, and the essential requirements, requirement, measures and components it runs through](annex/trace.webp)

The link map draws the same graph around one item. The hazard's card shows its risk before and after measures, here 33 down to 14.

![Close-up of the link map centred on a hazard, with the requirement that controls it, the essential requirements it addresses and the measures that mitigate it](annex/link-map.webp)

## Evidence

When someone reviews a test report or certificate, Annex stores the file's SHA-256 hash. If the file changes later, it's flagged as stale until someone reviews it again, so a report edited after approval doesn't keep that approval.

![Close-up of the evidence list, with one test report flagged because its file changed after review, and a certificate held up by an open task](annex/evidence.webp)

A requirement only shows as verified once the evidence behind it is approved and current. Having a test report linked isn't enough. The essential requirements page counts each one by how far along it is.

![Close-up of the essential requirements summary: 21 of 29 applicable requirements verified, with the rest split by what's missing](annex/coverage.webp)

## The standards library

Standards PDFs are licensed per user, so they stay on the computer. Annex splits each one into clauses, keeps the position of every line on the page and rebuilds tables and formulas. It indexes the result in SQLite, with full-text search and embeddings from a small local model, and a search uses both. On 20 held-out questions written the way an engineer would ask them, the right clause is in the top five results 19 times, and a search takes about 7 ms.

A clause reference opens the clause next to the official PDF page, with the cited text highlighted.

![Close-up of Annex III 1.2.1 of Regulation (EU) 2023/1230, highlighted on its page in the Official Journal](annex/citation.webp)

## AI help

Claude can work on the file from inside the app, or from Claude Code through an MCP server with 25 tools. For each question, a planner decides how much to read and shows why. A specific question gets the item, its links and the clauses they cite. A question about one document as a whole reads that document, cached for follow-ups. Finding gaps goes through every clause in scope, twelve at a time, so none are skipped. Only the context for that question is sent to Claude, and each document's licence sets whether that context can include its full text, short quotes or only the clause number.

Answers have to cite clauses with verbatim quotes. Annex looks each quote up on the page it names and flags any it can't find. It also compares the rest of each sentence with the text it cites, using fixed rules rather than a model. It checks numbers and units, PL and SIL levels, standard and clause numbers, dates, and whether the source says "shall", "should" or "may". To test the rules I changed facts in saved answers one at a time. They caught 44 of 49 wrong clause numbers, 20 of 23 wrong values and all 4 wrong dates. Changing "is" to "is not" in a description was almost never caught, because that can't be checked reliably without a model. Each sentence gets a label for how far it was checked, so a quote that exists in the source doesn't make the sentence around it look verified.

## Audit trail and releases

Annex reads git history and shows it as an audit trail: the fields each commit changed, the pull request that merged it and who approved it. Edits an AI agent made are marked as such, but commits stay in the name of the person who made them, since they're the one answering for the change. Each revision sent out is a release, cut as a git tag, and the compiled technical file lists those releases in its revision history.
