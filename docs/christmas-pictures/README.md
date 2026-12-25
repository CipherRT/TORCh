# How the Christmas pictures were made

The pictures in `img/christmas/` are our own 3D models, rendered with Blender's Python package and then given the faded colours, cream whites and grain of an old printed postcard. The website does not need any of this to run.

```
python3.11 -m venv v && v/bin/pip install bpy==4.5.0 pillow numpy
mkdir -p /tmp/work/f /tmp/work/r
v/bin/python tree.py big 1          # also: a, b, c, d
v/bin/python obj.py 1 36 /tmp/work/f bauble:0 gift:0 sock:0 sweet:0 snowman:head snowman:scarf snowman:body santa hearth cabin
v/bin/python flame.py /tmp/work/f/flame.png
v/bin/python post.py ../../img/christmas
```

`bauble`, `gift`, `sock` and `sweet` go from 0 to 3. `post.py` also prints the tree outlines that `js/christmas-art.js` uses for the snow.
