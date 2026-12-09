import os

os.environ.setdefault("PYTORCH_CUDA_ALLOC_CONF", "expandable_segments:True")

import gradio as gr
import spaces
import torch
from diffusers import FluxPipeline

MODEL_ID = "shauray/FLUX-UNCENSORED-merged"

# ZeroGPU provides CUDA emulation during Space startup. Keep model placement
# at module scope so ZeroGPU can swap the real GPU in for decorated calls.
print(f"Loading {MODEL_ID}...")
pipe = FluxPipeline.from_pretrained(
    MODEL_ID,
    torch_dtype=torch.bfloat16,
    use_safetensors=True,
)
pipe.to("cuda")
print("FLUX pipeline loaded.")


def validate_request(prompt: str, aspect_ratio: str) -> tuple[int, int]:
    if not prompt or not prompt.strip():
        raise gr.Error("Enter an image prompt first.")
    if len(prompt) > 3000:
        raise gr.Error("Prompts must be 3,000 characters or fewer.")

    dimensions = {
        "1:1": (1024, 1024),
        "16:9": (1024, 576),
        "9:16": (576, 1024),
        "4:3": (1024, 768),
        "3:4": (768, 1024),
    }
    if aspect_ratio not in dimensions:
        raise gr.Error("Choose a supported aspect ratio.")
    return dimensions[aspect_ratio]


@spaces.GPU(duration=180)
def generate_image(prompt: str, aspect_ratio: str):
    width, height = validate_request(prompt, aspect_ratio)
    result = pipe(
        prompt=prompt.strip(),
        width=width,
        height=height,
        num_inference_steps=20,
        guidance_scale=3.5,
        max_sequence_length=256,
    )
    return result.images[0]


with gr.Blocks(title="RZER FLUX Image Service") as demo:
    gr.Markdown(
        "# RZER — FLUX Image Service\n"
        "Cloud image generation powered by "
        "[shauray/FLUX-UNCENSORED-merged](https://huggingface.co/shauray/FLUX-UNCENSORED-merged)."
    )
    prompt = gr.Textbox(
        label="Prompt",
        placeholder="Describe the image you want to create...",
        lines=4,
        max_lines=8,
    )
    aspect = gr.Dropdown(
        choices=["1:1", "16:9", "9:16", "4:3", "3:4"],
        value="1:1",
        label="Aspect ratio",
    )
    generate = gr.Button("Generate image", variant="primary")
    output = gr.Image(label="Generated image", type="pil")
    generate.click(
        fn=generate_image,
        inputs=[prompt, aspect],
        outputs=output,
        api_name="generate",
    )
    gr.Examples(
        examples=[
            ["Anime warrior standing in a dense tropical jungle at sunset, cinematic lighting", "16:9"],
            ["A futuristic city street in the rain, highly detailed concept art", "16:9"],
        ],
        inputs=[prompt, aspect],
    )

demo.queue(default_concurrency_limit=1, max_size=8).launch()
