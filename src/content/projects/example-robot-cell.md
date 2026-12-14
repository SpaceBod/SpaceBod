---
title: Example project
year: 2026
summary: A placeholder that shows how a project page renders. It only appears in `npm run dev`.
tags: [ROS 2, C++, PCB]
links:
  - label: Repository
    href: https://github.com/SpaceBod
draft: true
order: 1
---

Replace this file, or copy it to start a new project. The file name becomes the URL:
`example-robot-cell.md` is served at `/work/example-robot-cell`.

## Front matter

- `title`, `year`, `summary`: shown in the list and at the top of the page.
- `tags`: short labels.
- `links`: buttons under the title.
- `cover`: an image file next to this one (for example `example-robot-cell.jpg`), or a full URL.
- `draft: true`: hidden on the live site.
- `order`: lower numbers sort first.

## Body

Normal markdown. Images can be full URLs (a Cloudinary link works well):

![Alt text](https://res.cloudinary.com/demo/image/upload/c_limit,w_1200,f_auto,q_auto/sample.jpg)

```cpp
// code blocks render in the mono face
auto path = planner.plan(start, goal, obstacles);
```
