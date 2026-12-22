<p align="center"><a href="https://tikiapi.com/models/wan-3-0"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.webp"><img src="assets/banner-light.webp" alt="Wan 3.0 API on TikiAPI: Photos, clips and sound in" width="100%"></picture></a></p>

<h1 align="center">Wan 3.0 API</h1>

<p align="center"><b>Wan 3.0 costs $0.056 a second at 720p on TikiAPI: $1.68 for a whole 30-second video. Alibaba's own price is $2.48.</b><br>Working examples in Python and Node.js: a video from text, from your own photos, and from another video.</p>

<p align="center">
<a href="https://tikiapi.com/dashboard/keys"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/button-key-dark.webp"><img src="assets/button-key-light.webp" alt="Get an API key" width="188"></picture></a>
<a href="https://tikiapi.com/docs"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/button-docs-dark.webp"><img src="assets/button-docs-light.webp" alt="Read the docs" width="188"></picture></a>
<a href="https://tikiapi.com/create"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/button-create-dark.webp"><img src="assets/button-create-light.webp" alt="Try it in the browser" width="188"></picture></a>
</p>

## Price

| | 30-second video | Price at Alibaba | You save | Rate |
| --- | --- | --- | --- | --- |
| **480p** | **$1.20** | $1.24 | 3% | $0.04 / s |
| **720p** | **$1.68** | $2.48 | 32% | $0.056 / s |
| **1080p** | **$3.00** | $4.95 | 39% | $0.10 / s |

Alibaba's price: [Alibaba Cloud Model Studio: model pricing](https://www.alibabacloud.com/help/en/model-studio/model-pricing), checked Dec 22, 2026.

<p align="center"><a href="https://tikiapi.com/models/wan-3-0"><img src="https://tikiapi.com/card/wan-3-0.png" alt="Wan 3.0 price on TikiAPI right now" width="560"></a><br><sub>This card is drawn from the live catalog: it always shows today's price.</sub></p>

No subscription, and the balance never expires. $5 unlocks every model.

## Quick start

**1. Get a key.** [Create an account](https://tikiapi.com/login) and [make a key](https://tikiapi.com/dashboard/keys). A test key (`tk_test_…`) is free and returns sample results, so you can build everything before you spend anything.

**2. Run an example.**

```bash
git clone https://github.com/tikiapi/wan-3.0-api
cd wan-3.0-api
export TIKIAPI_KEY=tk_live_...

# Python 3.9 or newer
pip install -r requirements.txt
python examples/python/text_to_video.py

# or Node.js 18 or newer, nothing to install
node examples/node/text_to_video.mjs
```

Each example asks for the exact price first, places the order, waits for it and saves the file next to you.

<details>
<summary><b>One request with plain cURL</b></summary>

```bash
# 1. Start the video
curl https://api.tikiapi.com/v1/generations \
  -H "Authorization: Bearer $TIKIAPI_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "wan-3.0",
    "prompt": "A golden tiki statue in sunglasses rides a wave at sunset, camera low over the water, warm light",
    "duration": 10,
    "aspect_ratio": "16:9",
    "resolution": "720p"
  }'

# 2. Check it until "status" is "succeeded"
curl https://api.tikiapi.com/v1/generations/GENERATION_ID \
  -H "Authorization: Bearer $TIKIAPI_KEY"
```

</details>

## Examples

| Example | Code | One run |
| --- | --- | --- |
| **Text to video**<br>A prompt in, a video with sound out | [Python](examples/python/text_to_video.py) · [Node.js](examples/node/text_to_video.mjs) | $0.20 |
| **Reference images**<br>Your product in your place | [Python](examples/python/references.py) · [Node.js](examples/node/references.mjs) | $0.28 |
| **Video to video**<br>Keep the motion of a clip and change its look | [Python](examples/python/video_to_video.py) · [Node.js](examples/node/video_to_video.mjs) | $0.45 |
| **Webhook**<br>A signed call to your server when an order is ready | [Python](examples/python/webhook.py) · [Node.js](examples/node/webhook.mjs) | Free |
| **Client**<br>Price, order, wait, save: one small file to copy into your project | [Python](examples/python/tikiapi.py) · [Node.js](examples/node/tikiapi.mjs) | |

**Reference images**

> The bottle from the first image stands on the counter of the beach bar from the second image. A hand slides it towards the camera, the label stays sharp, the string lights sway. Slow push-in, waves and a quiet ukulele

<table><tr><td align="center"><img src="assets/inputs/bottle.jpg" alt="Input image 1" width="260"><br><sub>First image</sub></td><td align="center"><img src="assets/inputs/beach-bar-night.jpg" alt="Input image 2" width="260"><br><sub>Second image</sub></td></tr></table>

## What you can send

| Field | Type | Required | Value |
| --- | --- | --- | --- |
| `model` | string | Yes | wan-3.0 |
| `prompt` | string | Yes | What happens in the video. Up to 4,000 characters. |
| `duration` | integer | Yes | Length in seconds, 5 to 30. You pay for exactly this many. |
| `aspect_ratio` | string | No | One of 16:9, 9:16, 1:1, 4:3, 3:4. |
| `resolution` | string | No | 480p, 720p, 1080p |
| `images` | string[] | No | Up to 10 reference images as public https links (PNG, JPEG or WebP). |
| `audios` | string[] | No | Up to 5 reference audio clips (MP3 or WAV, up to 15 MB, 15 s in all) as public https links, next to at least one image or video. |
| `videos` | string[] | No | Up to 5 reference videos as public https links (MP4 or MOV, up to 50 MB each, 15 s in all). 480p, 720p, 1080p only; billed by the clip's seconds, the videos' own seconds are free. |

**Length:** 5 to 30 seconds · **Resolution:** 480p, 720p and 1080p · **Aspect ratios:** 16:9, 9:16, 1:1, 4:3, 3:4 · **Sound:** Yes, in every video · **Reference images:** Up to 10 · **Reference videos:** Up to 5 · **Reference audio:** Up to 5 · **Result files:** Kept for 30 days

Model id: `wan-3.0`. `POST /v1/generations/estimate` takes the same fields and answers with the price, without placing the order. The whole API is in the [OpenAPI file](https://tikiapi.com/openapi.json).

## Use it from Claude Code, Codex or Cursor

Connect the MCP server once and ask in plain words. You sign in in the browser, so there is no key to copy.

```bash
# Claude Code: then run /mcp and sign in
claude mcp add --transport http tikiapi https://mcp.tikiapi.com/mcp

# Codex
codex mcp add tikiapi --url https://mcp.tikiapi.com/mcp
codex mcp login tikiapi
```

Cursor: add this to `~/.cursor/mcp.json`.

```json
{ "mcpServers": { "tikiapi": { "url": "https://mcp.tikiapi.com/mcp" } } }
```

Then ask:

> Make a 10-second Wan 3.0 video of this bottle on this beach bar. Show me the price first.

## Errors worth handling

Every error has the same shape: `{ "error": { "code", "message", "retryable", "request_id" } }`. Branch on `code`.

| Code | What to do |
| --- | --- |
| `insufficient_balance` | The balance doesn't cover the order. `top_up_url` in the error leads to the top-up page |
| `rate_limited`, `too_many_concurrent_jobs` | Wait for the seconds in `Retry-After`, or send `queue: true` to let the order wait its turn |
| `invalid_parameter` | `path` names the field and `hint` says what is expected |
| `content_refused`, `input_refused` | The model refused the prompt or a file. Change it before you send it again |
| `bad_input_file` | The link must be public and lead straight to the file |
| `provider_busy`, `timed_out` | Send the order again in a few minutes |

[All error codes](https://tikiapi.com/docs/errors)

## Questions

**Is Wan 3.0 cheaper on TikiAPI than at Alibaba?**<br>
Yes. 30-second video, 720p: $1.68 on TikiAPI, $2.48 at Alibaba's published price. That is 32% less.

**How long can a Wan 3.0 video be?**<br>
From 5 to 30 seconds in one request. You choose the length with the duration parameter.

**What resolution does Wan 3.0 output?**<br>
480p, 720p and 1080p. You pick it with the resolution parameter; each size has its own price.

**Does Wan 3.0 generate sound?**<br>
Yes. Every video comes with audio generated together with the picture, in one pass.

**Can I give Wan 3.0 my own files?**<br>
Yes. One request takes up to 10 images, up to 5 videos and up to 5 audio files.

## The same key works for

<p align="center">
<a href="https://github.com/tikiapi/seedance-2.6-api"><img src="assets/more/seedance-2.6-api.webp" alt="Seedance 2.6 API" width="132"></a>
<a href="https://github.com/tikiapi/kling-4.5-api"><img src="assets/more/kling-4.5-api.webp" alt="Kling 4.5 API" width="132"></a>
<a href="https://github.com/tikiapi/nano-banana-3-api"><img src="assets/more/nano-banana-3-api.webp" alt="Nano Banana 3 API" width="132"></a>
<a href="https://github.com/tikiapi/gemini-omni-api"><img src="assets/more/gemini-omni-api.webp" alt="Gemini Omni 1.2 Flash API" width="132"></a>
<a href="https://github.com/tikiapi/magi-2-api"><img src="assets/more/magi-2-api.webp" alt="MAGI-2 API" width="132"></a>
<a href="https://github.com/tikiapi/happywan-api"><img src="assets/more/happywan-api.webp" alt="HappyWan API" width="132"></a>
<a href="https://github.com/tikiapi/muse-api"><img src="assets/more/muse-api.webp" alt="Muse Video 2 and Muse Image 2 API" width="132"></a>
<a href="https://github.com/tikiapi/gpt-image-api"><img src="assets/more/gpt-image-api.webp" alt="GPT Image 2.6 API" width="132"></a>
<a href="https://github.com/tikiapi/seedream-api"><img src="assets/more/seedream-api.webp" alt="Seedream 5.5 and 5.0 API" width="132"></a>
<a href="https://github.com/tikiapi/suno-api"><img src="assets/more/suno-api.webp" alt="Suno V6 API" width="132"></a>
<a href="https://github.com/tikiapi/audio-api"><img src="assets/more/audio-api.webp" alt="Fish Audio, ElevenLabs and Whisper API" width="132"></a>
<a href="https://github.com/tikiapi/llm-api"><img src="assets/more/llm-api.webp" alt="Claude, GPT, Gemini, Kimi, GLM and Grok API" width="132"></a>
</p>

[All models and prices](https://tikiapi.com/models) · [Docs](https://tikiapi.com/docs) · [Skills for AI agents](https://github.com/tikiapi/skills) · [Status](https://status.tikiapi.com) · [support@tikiapi.com](mailto:support@tikiapi.com)

<sub>The code is under the [MIT licence](LICENSE). Wan 3.0 is made by Alibaba; the name belongs to its owner. TikiAPI is an independent service, not affiliated with Alibaba. The golden Tiki was drawn with Nano Banana 3 on TikiAPI.</sub>
