import bpy, bmesh, math, random, sys
from mathutils import Vector, Matrix, Euler, noise
V=Vector
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=40; s.cycles.use_denoising=True; s.cycles.max_bounces=5; s.render.film_transparent=True
    s.cycles.transparent_max_bounces=8; s.view_settings.view_transform='AgX' if False else 'Standard'; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.threads_mode='FIXED'; s.render.threads=4
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.42,.5,.55,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
    def sun(e,rot,col,ang):
        l=bpy.data.lights.new('s','SUN'); l.energy=e; l.color=col; l.angle=ang; o=bpy.data.objects.new('s',l); o.rotation_euler=[math.radians(a) for a in rot]; s.collection.objects.link(o)
    sun(3.4,(48,-34,0),(1,.9,.74),.12)       # warm key from the upper left front
    sun(.7,(75,60,0),(.75,.85,1),.6)
    return s
def add(o): bpy.context.scene.collection.objects.link(o); return o
def srgb(h):
    h=h.lstrip('#'); return tuple((lambda c: c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4)(int(h[i:i+2],16)/255) for i in (0,2,4))+(1,)
def mat(name,col,rough=.7,metal=0,bump=0,bscale=20,var=0,vscale=6,emit=0,spec=.4,sheen=0,sss=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree; b=n.nodes['Principled BSDF']; c=srgb(col)
    b.inputs['Base Color'].default_value=c; b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Specular IOR Level'].default_value=spec; b.inputs['Sheen Weight'].default_value=sheen
    if sss: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(.1,.08,.06)
    if emit: b.inputs['Emission Color'].default_value=c; b.inputs['Emission Strength'].default_value=emit
    tc=n.nodes.new('ShaderNodeTexCoord')
    if var:
        t=n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=vscale; t.inputs['Detail'].default_value=5; n.links.new(tc.outputs['Object'],t.inputs['Vector'])
        r=n.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value=.3; r.inputs[2].default_value=.7; r.inputs[3].default_value=1-var; r.inputs[4].default_value=1+var*.6; n.links.new(t.outputs[0],r.inputs[0])
        o=n.nodes.new('ShaderNodeObjectInfo'); a=n.nodes.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; a.inputs[1].default_value=var*.7; a.inputs[2].default_value=1-var*.35; n.links.new(o.outputs['Random'],a.inputs[0]); k=n.nodes.new('ShaderNodeMath'); k.operation='MULTIPLY'; n.links.new(r.outputs[0],k.inputs[0]); n.links.new(a.outputs[0],k.inputs[1])
        x=n.nodes.new('ShaderNodeVectorMath'); x.operation='SCALE'; x.inputs[0].default_value=c[:3]; n.links.new(k.outputs[0],x.inputs['Scale']); n.links.new(x.outputs[0],b.inputs['Base Color'])
    if bump:
        t=n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=bscale; t.inputs['Detail'].default_value=6; n.links.new(tc.outputs['Object'],t.inputs['Vector']); p=n.nodes.new('ShaderNodeBump'); p.inputs['Strength'].default_value=bump; p.inputs['Distance'].default_value=.05; n.links.new(t.outputs[0],p.inputs['Height']); n.links.new(p.outputs[0],b.inputs['Normal'])
    return m
def meshobj(name,vs,fs,m=None,smooth=False):
    d=bpy.data.meshes.new(name); d.from_pydata(vs,[],fs); d.update()
    if m: d.materials.append(m)
    if smooth: d.polygons.foreach_set('use_smooth',[True]*len(d.polygons))
    return bpy.data.objects.new(name,d)
def inst(data,mw): o=bpy.data.objects.new('i',data); o.matrix_world=mw; add(o); return o
def ball(c,r,m,sc=(1,1,1),rough=0,seed=0,sub=4,rot=(0,0,0),freq=1.3):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1)
    for v in bm.verts:
        p=v.co.copy(); k=1+rough*noise.noise(p*freq+V((seed,seed*2,0))) if rough else 1; v.co=V((p.x*sc[0],p.y*sc[1],p.z*sc[2]))*r*k
    d=bpy.data.meshes.new('b'); bm.to_mesh(d); d.materials.append(m); d.polygons.foreach_set('use_smooth',[True]*len(d.polygons)); o=bpy.data.objects.new('b',d); o.location=c; o.rotation_euler=[math.radians(a) for a in rot]; return add(o)
def tube(pts,r,m,radii=None,smooth=True,res=5,cyclic=False,typ='NURBS'):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=res; c.use_fill_caps=True; s=c.splines.new(typ); s.points.add(len(pts)-1)
    for i,p in enumerate(pts): s.points[i].co=(*p,1); s.points[i].radius=radii[i] if radii else 1
    s.use_endpoint_u=not cyclic; s.order_u=min(4,len(pts)) ; s.use_cyclic_u=cyclic; s.resolution_u=10; c.materials.append(m); return add(bpy.data.objects.new('t',c))
def box(c,s,m,bev=.02,rot=(0,0,0),seg=3):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts: v.co=V((v.co.x*s[0],v.co.y*s[1],v.co.z*s[2]))
    if bev: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(bev,min(s)*.45),segments=seg,affect='EDGES')
    d=bpy.data.meshes.new('x'); bm.to_mesh(d); d.materials.append(m); o=bpy.data.objects.new('x',d); o.location=c; o.rotation_euler=[math.radians(a) for a in rot]; return add(o)
def lathe(prof,m,c=(0,0,0),n=64,rot=(0,0,0),sc=1):
    vs=[];fs=[];k=len(prof)
    for i in range(n):
        a=i/n*2*math.pi
        for r,z in prof: vs.append((r*math.cos(a)*sc,r*math.sin(a)*sc,z*sc))
    for i in range(n):
        for j in range(k-1): fs.append((i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+j+1,i*k+j+1))
    o=meshobj('l',vs,fs,m,True); o.location=c; o.rotation_euler=[math.radians(a) for a in rot]; return add(o)
def torus(c,R,r,m,rot=(0,0,0),sc=(1,1,1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=64,minor_segments=16,location=c,rotation=[math.radians(a) for a in rot]); o=bpy.context.object; o.scale=sc; o.data.materials.append(m); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); return o
def meta(els,m,res=.05,thr=.6):
    # els: (centre, radius) blended into one smooth body
    d=bpy.data.metaballs.new('m%d'%random.randrange(10**9)); d.resolution=res; d.render_resolution=res; d.threshold=thr; o=bpy.data.objects.new(d.name,d); add(o)
    for c,r in els: e=d.elements.new(); e.co=c; e.radius=r*1.55
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); me.materials.clear(); me.materials.append(m); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); return add(bpy.data.objects.new('m',me))
def chain(a,b,ra,rb,n=8): a,b=V(a),V(b); return [(a.lerp(b,i/(n-1)),ra+(rb-ra)*i/(n-1)) for i in range(n)]
def shoot(path,w,h,cx,cz,width,samples=40,tilt=0,cy=0):
    s=bpy.context.scene; c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=width if w>=h else width*h/w; o=add(bpy.data.objects.new('c',c)); t=math.radians(tilt); o.rotation_euler=(math.pi/2-t,0,0); o.location=(cx,cy-60*math.cos(t),cz+60*math.sin(t)); c.clip_end=300; s.camera=o; s.render.resolution_x=w; s.render.resolution_y=h; s.cycles.samples=samples; s.render.filepath=path; bpy.ops.render.render(write_still=True)
