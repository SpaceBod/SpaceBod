---
title: Shader engine
year: 2026
summary: A Minecraft mod that ran community shader packs on the game's Vulkan renderer. It has passed 12k downloads, and I'm now rebuilding it.
role: Personal project
period: 2026
tags: [Vulkan, Java, GLSL, SPIR-V]
order: 6
---

Shader packs are community-made graphics mods for Minecraft that add lighting, shadows and reflections. The game now has a Vulkan renderer, but the packs were all written for OpenGL. My first shader engine translated them to run natively on Vulkan, with no changes needed from the pack authors. It has passed 12k downloads, and I've shelved it for now while I work on a rebuild.

## Translating shaders

A pack is a folder of GLSL written to OpenGL's rules. The engine parsed each program, rewrote it for Vulkan and compiled it to SPIR-V. It then validated the output, since optimisers occasionally emit something broken, and recompiled without optimisation whenever that happened. Every program in the most popular packs compiled.

The differences between OpenGL and Vulkan run deeper than syntax. OpenGL tracks resources and synchronisation for you, whereas Vulkan leaves all of it to you. I placed the barriers between passes by hand, keeping them as narrow as possible so the GPU was never left idle, folded clears into each render pass and mapped OpenGL's image formats onto Vulkan's. Macs run Vulkan through a translation layer on top of Metal that lacks geometry shaders, so the engine merged simple geometry stages into the stages on either side.

## Measuring before keeping anything

Frame-rate numbers are noisy, so the benchmark harness played scripted camera paths through fixed worlds, started a fresh JVM for every run and interleaved the variants under comparison. Runs of identical builds established the noise floor, and a change only counted if it beat twice the combined noise of both runs:

```python
spread = 2 * math.hypot(a_sd, b_sd)
counts = abs(b_mean - a_mean) > spread
```

Every optimisation sat behind its own switch, and anything that didn't pay its way stayed off. A pipeline cache, for example, showed no gain in testing, so it shipped disabled.

## The new version

The new version rethinks what a pack is. Instead of a folder of shader code, a pack becomes a typed document of parameters, validated against a schema and against the shaders themselves. A broken pack reports exactly what's wrong, and the game falls back to its default look. The shaders are written in Slang, and passes are scheduled by my own render graph, whose barriers are verified by replaying 20,000 random graphs against an independent model of Vulkan synchronisation.
