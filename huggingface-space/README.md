---
title: RZER FLUX Image Service
emoji: 🎨
colorFrom: indigo
colorTo: purple
sdk: gradio
sdk_version: 6.15.1
app_file: app.py
python_version: "3.12"
startup_duration_timeout: 1h
hardware: zero-a10g
short_description: RZER cloud image generation with FLUX
models:
  - shauray/FLUX-UNCENSORED-merged
---

# RZER FLUX Image Service

A Gradio ZeroGPU service for RZER Image Studio using
[shauray/FLUX-UNCENSORED-merged](https://huggingface.co/shauray/FLUX-UNCENSORED-merged).

## Hardware and quota

This Space is configured for Hugging Face ZeroGPU (`zero-a10g`, the legacy hardware identifier).
The current ZeroGPU documentation describes a 48 GB default allocation and account-based daily quotas.
Generation can queue or stop when the signed-in user's quota is exhausted.

The model repository is approximately 33.9 GB. Initial startup downloads the model and can take a long time.
The full BF16 pipeline may exceed the available memory in some runtime conditions; this Space must be tested
on the actual ZeroGPU allocation before it can be considered operational.

## Setup

1. Create a new **Gradio** Space on Hugging Face.
2. Select **ZeroGPU** hardware (the `zero-a10g` flavor) when creating it.
3. Upload `app.py`, `requirements.txt`, and this README to the Space.
4. Wait for the first build and model download to finish.
5. Copy the Space URL into RZER Settings.

Do not put a Hugging Face access token in this repository. RZER sends the user's own token when calling the
Space API so usage is associated with that Hugging Face account.

## API

The Gradio API is exposed as `/generate` and accepts a prompt and aspect ratio.
RZER calls the queue-based Gradio HTTP API at `/gradio_api/call/generate`.

## Model

- Model: `shauray/FLUX-UNCENSORED-merged`
- Pipeline: Diffusers `FluxPipeline`
- Output: text-to-image only
- Steps: 20
- Guidance scale: 3.5

This Space does not implement image-to-image editing. RZER should clearly report that limitation if a reference
image is attached.
