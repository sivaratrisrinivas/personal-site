# In the Way demo video

The In the Way card has no video yet. The slot is an HTML comment at the top of `<article class="card" id="in-the-way">` in `index.html`, so visitors see nothing empty.

To add the video, run these commands from the repo root, replacing `/path/to/demo.mp4` with the finished video:

```sh
mkdir -p assets/in-the-way
ffmpeg -i /path/to/demo.mp4 -map 0:v:0 -vf scale=1280:720:flags=lanczos -r 24 -c:v libx264 -preset slow -crf 28 -maxrate 900k -bufsize 1800k -pix_fmt yuv420p -profile:v high -movflags +faststart -an assets/in-the-way/in-the-way-demo.mp4
ffmpeg -ss 5 -i /path/to/demo.mp4 -frames:v 1 -vf scale=1280:720:flags=lanczos -q:v 4 assets/in-the-way/in-the-way-demo-poster.jpg
```

Keep the video under 5 MB; raise `-crf` if it is larger. Pick a representative timestamp for the poster in place of `5`. The command assumes a 16:9 source. If the source has a different aspect ratio, adjust the dimensions and the `#in-the-way .card-media video` rule in `css/home.css`.

Replace the comment with this markup, changing the description to match the video:

```html
                <figure class="card-media">
                    <video data-loop muted loop playsinline preload="none" poster="assets/in-the-way/in-the-way-demo-poster.jpg" width="1280" height="720" aria-label="Describe the video here.">
                        <source src="assets/in-the-way/in-the-way-demo.mp4" type="video/mp4" />
                    </video>
                    <figcaption class="sr-only">Describe the video here.</figcaption>
                </figure>
```

No CSS or JavaScript change is needed. `css/home.css` already shows both game videos in 16:9, and `js/home.js` plays every `video[data-loop]` only while it is on screen. With reduced motion, the poster stays and the visitor can press play.

Then run `node --test`. The tests in `tests/games.test.js` check that every referenced media file exists and is small enough.
