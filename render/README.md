# Render the places

The scenes behind the pictures in `assets/environments`, ready for a computer with a strong graphics card.

1. Install [Blender](https://www.blender.org/download/) 5.0 or newer and [Python](https://www.python.org/downloads/).
2. Double-click `start.bat`. It downloads the scanned plants, rocks and skies once (about 500 MB), makes a quick test picture, then renders every waiting place.
3. Run `pip install pillow numpy`, then `python render.py add` to put the finished pictures into the library.

To look at a place first, open Blender, go to Scripting, open `show.py` and press Run. Then press N in the 3D view and pick a place in the Places tab. It is a light preview without rendering. It needs the pieces that `start.bat` downloads.

You can stop at any time and start again later: finished places are skipped. `python render.py -h` lists the options.

The ground photos, plants, rocks and skies are from [Poly Haven](https://polyhaven.com) (CC0).
