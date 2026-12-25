# Ürün görselleri: blender -b --factory-startup -P urunler.py -- <cikti> [ornek] [boyut] [ad,ad]
import bpy, math, sys
from mathutils import Vector
A = sys.argv[sys.argv.index('--') + 1:]
CIKTI, ORNEK, BOYUT = A[0], int(A[1]) if len(A) > 1 else 128, int(A[2]) if len(A) > 2 else 900
SECIM = A[3].split(',') if len(A) > 3 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = 'CYCLES'; S.cycles.samples = ORNEK; S.cycles.use_denoising = True
try:
    pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices()
    for d in pr.devices: d.use = True
    S.cycles.device = 'GPU'
except Exception as e: print('CPU', e)
S.render.resolution_x = S.render.resolution_y = BOYUT; S.render.film_transparent = True
S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'
S.view_settings.view_transform = 'Standard'
S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True
S.world.node_tree.nodes['Background'].inputs[0].default_value = (0.86, 0.92, 1, 1); S.world.node_tree.nodes['Background'].inputs[1].default_value = 0.55

def lin(h): return tuple(((c / 255) / 12.92 if c / 255 <= 0.04045 else ((c / 255 + 0.055) / 1.055) ** 2.4) for c in bytes.fromhex(h)) + (1,)
def mat(ad, renk, puruz=0.45, metal=0, isik=0):
    m = bpy.data.materials.new(ad); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(renk); b.inputs['Roughness'].default_value = puruz; b.inputs['Metallic'].default_value = metal
    if isik: b.inputs['Emission Color'].default_value = lin(renk); b.inputs['Emission Strength'].default_value = isik
    return m
BEYAZ, KREM, GECE, PANEL = mat('beyaz', 'f4f2ec', .4), mat('krem', 'ddd8cc', .5), mat('gece', '16243f', .35), mat('panel', '2b416d', .4)
LAMBA, CINI, METAL, SU = mat('lamba', 'ffb92e', .5), mat('cini', '12757f', .7), mat('metal', 'b9c0c8', .28, 1), mat('su', '4fa3d8', .05)
ISIK, YAZI, KUMAS, AHSAP = mat('isik', 'ffab1a', .6, 0, .55), mat('yazi', 'ffffff', .5, 0, 1.1), mat('kumas', '12757f', .95), mat('ahsap', 'c98a55', .6)

def bitir(o, m, pah=0, dis=4):
    o.data.materials.append(m)
    if pah: b = o.modifiers.new('p', 'BEVEL'); b.width = pah; b.segments = dis; b.limit_method = 'ANGLE'
    for p in getattr(o.data, 'polygons', []): p.use_smooth = True
    if o.type == 'MESH':
        n = o.modifiers.new('n', 'WEIGHTED_NORMAL'); n.keep_sharp = True
    return o
def kutu(x, y, z, yer, m, pah=.08, don=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=yer, rotation=don); o = bpy.context.object; o.scale = (x, y, z)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); return bitir(o, m, pah)
def sil(r, h, yer, m, eksen='z', pah=.05):
    don = {'z': (0, 0, 0), 'x': (0, math.pi / 2, 0), 'y': (math.pi / 2, 0, 0)}[eksen]
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=r, depth=h, location=yer, rotation=don); return bitir(bpy.context.object, m, pah)
def halka(R, r, yer, m, eksen='z'):
    don = {'z': (0, 0, 0), 'x': (0, math.pi / 2, 0), 'y': (math.pi / 2, 0, 0)}[eksen]
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=96, minor_segments=20, location=yer, rotation=don); return bitir(bpy.context.object, m)
def kure(r, yer, m, olcek=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=r, location=yer); o = bpy.context.object; o.scale = olcek; return bitir(o, m)
def yazi(s, boy, yer, m=YAZI):
    bpy.ops.object.text_add(location=yer, rotation=(math.pi / 2, 0, 0)); o = bpy.context.object; o.data.body = s; o.data.size = boy; o.data.align_x = 'CENTER'; o.data.align_y = 'CENTER'; o.data.extrude = .004; o.data.offset = .012; o.data.materials.append(m)

def merkez():
    kutu(2.3, 2.3, .16, (0, 0, .1), GECE, .07); kutu(2.4, 2.4, .56, (0, 0, .46), BEYAZ, .24)
    halka(.62, .045, (0, 0, .745), ISIK); sil(.5, .03, (0, 0, .745), KREM, pah=.01)
    for i in range(3): sil(.035, .02, (-.2 + i * .2, -1.2, .42), ISIK if i == 0 else PANEL, 'y', 0)
def role():
    kutu(2.1, .16, 2.1, (-.25, .35, 1.05), BEYAZ, .09); kutu(1.36, .14, 1.4, (-.25, .25, 1.05), KREM, .05)
    kutu(.64, .16, 1.3, (-.58, .19, 1.05), BEYAZ, .05, (.05, 0, 0)); kutu(.64, .16, 1.3, (.08, .19, 1.05), BEYAZ, .05, (-.05, 0, 0)); sil(.035, .03, (-.58, .09, 1.5), ISIK, 'y', 0)
    kutu(1.05, .5, .95, (.95, -.75, .475), GECE, .1); kutu(.8, .03, .34, (.95, -1.0, .36), LAMBA, .01)
    for i in range(4): sil(.075, .05, (.62 + i * .22, -.75, .96), METAL, 'z', .01)
def vana():
    sil(.62, 1.35, (.3, 0, 1.0), BEYAZ, 'x', .12); sil(.635, .16, (.55, 0, 1.0), LAMBA, 'x', .03); sil(.5, .05, (1.0, 0, 1.0), GECE, 'x', .02)
    kutu(.62, .05, .34, (.05, -.6, 1.12), GECE, .02); yazi('21°', .25, (.05, -.632, 1.11))
    sil(.34, .34, (-.52, 0, 1.0), METAL, 'x', .04); sil(.26, .5, (-.9, 0, 1.0), METAL, 'x', .04); sil(.2, 1.0, (-.95, 0, .5), METAL, 'z', .03); sil(.3, .2, (-.95, 0, .42), METAL, 'z', .04); sil(.42, .05, (-.95, 0, .03), KREM, 'z', .02)
def termostat():
    sil(1.12, .26, (0, .12, 1.14), BEYAZ, 'y', .1); sil(.97, .06, (0, -.04, 1.14), GECE, 'y', .02); yazi('21°', .72, (.05, -.085, 1.18))
    for i in range(28):
        a = math.radians(225 - i * 10); v = i < 17; kutu(.028, .02, .13, (math.cos(a) * .82, -.08, 1.14 + math.sin(a) * .82), ISIK if v else PANEL, 0, (0, math.pi / 2 - a, 0))
def motor():
    kutu(3.0, .22, .16, (0, 0, 2.1), METAL, .04); kutu(.42, .42, .3, (-.95, 0, 2.02), GECE, .07); sil(.24, 1.25, (-.95, 0, 1.3), BEYAZ, 'z', .08); halka(.235, .02, (-.95, 0, .86), ISIK)
    n, k = 160, 24; V, F = [], []
    for j in range(k + 1):
        for i in range(n + 1):
            u = i / n; V.append((-.45 + u * 1.85, math.sin(u * math.pi * 11) * (.11 + .03 * j / k), 2.0 - 1.95 * j / k))
    for j in range(k):
        for i in range(n): a = j * (n + 1) + i; F.append((a, a + 1, a + n + 2, a + n + 1))
    me = bpy.data.meshes.new('p'); me.from_pydata(V, [], F); o = bpy.data.objects.new('p', me); S.collection.objects.link(o); s = o.modifiers.new('k', 'SOLIDIFY'); s.thickness = .02; bitir(o, KUMAS)
def kilit():
    kutu(2.0, .2, 2.4, (0, .35, 1.2), LAMBA, .05); kutu(.74, .1, 2.0, (-.3, .2, 1.2), METAL, .08)
    sil(.44, .5, (-.3, -.06, 1.62), BEYAZ, 'y', .09); sil(.3, .06, (-.3, -.34, 1.62), GECE, 'y', .02); kutu(.09, .05, .4, (-.3, -.38, 1.62), BEYAZ, .02); halka(.37, .018, (-.3, -.312, 1.62), ISIK, 'y')
    sil(.12, .4, (-.3, 0, .72), METAL, 'y', .02); kutu(1.05, .13, .17, (.12, -.2, .72), METAL, .06)
def sensor():
    kutu(1.05, .3, 2.3, (-.62, .3, 1.15), KREM, .05); kutu(1.05, .3, 2.3, (.62, .3, 1.15), KREM, .05)
    kutu(.52, .24, 1.35, (-.42, .06, 1.2), BEYAZ, .11); kutu(.26, .2, .8, (.3, .08, 1.2), BEYAZ, .08); sil(.04, .03, (-.42, -.07, 1.66), ISIK, 'y', 0)
    for z in (1.0, 1.4): kutu(.09, .02, .03, (.3, -.025, z), GECE, 0)
def olcer():
    kutu(1.1, .9, 1.5, (-.55, .1, .75), BEYAZ, .08); kutu(1.1, .5, .8, (-.55, -.25, .75), GECE, .05); yazi('2,9', .32, (-.55, -.515, .8)); kutu(.5, .02, .04, (-.55, -.51, .52), ISIK, 0)
    for i in range(4): sil(.08, .04, (-.94 + i * .26, .1, 1.5), METAL, 'z', .01)
    for i, x in enumerate((.65, 1.2)):
        halka(.27, .1, (x, -.35 + i * .35, .42), PANEL, 'x'); sil(.1, 1.0 + i * .2, (x, -.35 + i * .35, .42), LAMBA if i else CINI, 'x', .02); kutu(.24, .2, .16, (x, -.35 + i * .35, .74), GECE, .04)
def hareket():
    sil(.62, .12, (0, 0, .06), GECE, 'z', .03); sil(.12, .5, (0, 0, .35), METAL, 'z', .02); kure(.78, (0, 0, 1.2), BEYAZ)
    o = kure(.6, (.12, -.3, 1.24), GECE); kure(.3, (.2, -.72, 1.3), PANEL); sil(.035, .04, (.2, -1.02, 1.32), ISIK, 'y', 0)
def priz():
    sil(.98, .75, (0, .1, 1.0), BEYAZ, 'y', .14); sil(.74, .04, (0, -.27, 1.0), KREM, 'y', .01); halka(.74, .035, (0, -.27, 1.0), ISIK, 'y'); sil(.6, .02, (0, -.29, 1.0), PANEL, 'y', 0)
    for x in (-.24, .24): sil(.085, .03, (x, -.3, 1.0), mat('d', '05080f', .8), 'y', 0)
    for z in (.47, 1.53): kutu(.16, .03, .1, (0, -.3, z), METAL, .01)
def suser():
    sil(1.0, .3, (-.15, .2, .22), BEYAZ, 'z', .1); sil(.72, .03, (-.15, .2, .375), KREM, 'z', .01); sil(.05, .03, (-.15, -.32, .385), ISIK, 'z', 0)
    kure(.16, (-.15, .22, .39), SU, (1, 1, .12)); 
    kure(.9, (.55, -.7, 0), SU, (1, .62, .07)); kure(.3, (-.62, -1.05, 0), SU, (1, .8, .14)); kure(.14, (1.35, -.1, 0), SU, (1, 1, .3))
def ekran():
    kutu(2.7, .16, 1.9, (0, 0, 1.12), BEYAZ, .1, (-.12, 0, 0)); g = bpy.data.objects.new('g', None); S.collection.objects.link(g)
    p = [kutu(2.45, .03, 1.65, (0, -.085, 0), GECE, .01)]
    for i, (x, z, w, h, m) in enumerate([(-.78, .36, .72, .72, ISIK), (.02, .36, .72, .72, PANEL), (.82, .36, .72, .72, mat('c', '12757f', .5, 0, .5)), (-.38, -.42, 1.52, .62, PANEL), (.82, -.42, .72, .62, PANEL)]): p.append(kutu(w, .03, h, (x, -.105, z), m, .012))
    for h, x in zip((.12, .2, .3, .38, .3, .2, .12), range(7)): p.append(kutu(.1, .02, h, (-.86 + x * .16, -.125, -.6 + h / 2), ISIK, 0))
    for o in p: o.parent = g
    g.location = (0, 0, 1.12); g.rotation_euler = (-.12, 0, 0); kutu(1.0, .8, .1, (0, .35, .05), GECE, .04); kutu(.5, .12, .9, (0, .42, .45), GECE, .04, (.35, 0, 0))

URUN = {'kutu': merkez, 'role': role, 'vana': vana, 'termostat': termostat, 'motor': motor, 'kilit': kilit, 'sensor': sensor, 'olcer': olcer, 'hareket': hareket, 'priz': priz, 'su': suser, 'ekran': ekran}
YUKSEK = {'kutu': .35, 'su': .15, 'olcer': .7, 'hareket': .95, 'motor': 1.1, 'kilit': 1.2, 'sensor': 1.15}
def alan(yer, boy, guc, renk):
    d = bpy.data.lights.new('i', 'AREA'); d.size = boy; d.energy = guc; d.color = renk; o = bpy.data.objects.new('i', d); o.location = yer; o.rotation_euler = (Vector((0, 0, .8)) - Vector(yer)).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(o)
for ad, yap in URUN.items():
    if SECIM and ad not in SECIM: continue
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    yap()
    bpy.ops.mesh.primitive_plane_add(size=30); bpy.context.object.is_shadow_catcher = True
    alan((-3.5, -4, 5.5), 2.6, 420, (1, .95, .87)); alan((5, -2.5, 3), 4, 130, (.85, .92, 1)); alan((1, 5, 4), 3, 180, (1, 1, 1))
    c = bpy.data.cameras.new('k'); c.lens = 70; k = bpy.data.objects.new('k', c); S.collection.objects.link(k); h = YUKSEK.get(ad, 1.0)
    yon = Vector((.42, -1, .42 if h > .5 else .72)).normalized(); k.location = Vector((0, 0, h)) + yon * 8.2; k.rotation_euler = (-yon).to_track_quat('-Z', 'Y').to_euler(); S.camera = k
    S.render.filepath = f'{CIKTI}/{ad}.png'; bpy.ops.render.render(write_still=True)
