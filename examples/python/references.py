"""Reference images: your product in your place."""

from tikiapi import make

make(
    "references",
    model="wan-3.0",
    prompt="The bottle from the first image stands on the counter of the beach bar from the second image. A hand slides it towards the camera, the label stays sharp, the string lights sway. Slow push-in, waves and a quiet ukulele",
    images=[
        "https://raw.githubusercontent.com/tikiapi/wan-3.0-api/main/assets/inputs/bottle.jpg",
        "https://raw.githubusercontent.com/tikiapi/wan-3.0-api/main/assets/inputs/beach-bar-night.jpg",
    ],
    duration=5,
    aspect_ratio="9:16",
    resolution="720p",
)
