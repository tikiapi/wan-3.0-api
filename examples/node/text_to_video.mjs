// Text to video: a prompt in, a video with sound out.

import { make } from "./tikiapi.mjs";

await make("text_to_video", {
  model: "wan-3.0",
  prompt: "A street cook tosses noodles in a flaming wok at a night market. Handheld close-up, steam and sparks, sizzling oil, the crowd murmurs behind",
  duration: 5,
  aspect_ratio: "16:9",
  resolution: "480p",
});
