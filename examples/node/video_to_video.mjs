// Video to video: keep the motion of a clip and change its look.

import { make } from "./tikiapi.mjs";

await make("video_to_video", {
  model: "wan-3.0",
  prompt: "The same scene, motion and camera as in the video, but everything is handmade claymation: fingerprints in the clay, tiny paper props, warm desk-lamp light",
  videos: ["https://tikiapi.com/video/last-slice.mp4"],
  duration: 8,
  aspect_ratio: "9:16",
  resolution: "720p",
});
