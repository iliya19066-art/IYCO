Import math
import os
import bpy
import bmesh
from mathutils import Vector

# ==============================================================================
# IYCO VELTARA 3000i GX - STAGE 1 (Blender 5.3.1, Corrected v3)
# Body surface (9-point cross-section loft with vertical wheel-well inner wall
# and horizontal roof above the tire, extra stations at axle +/- 0.40,
# arch-preserving bbox compensation), hollow-ring tires + rims centered at Z=0.34,
# orthographic check cameras, per-tire and final body bounding box printout.
# ==============================================================================

SCENE_CFG = {
    "length": 4.65,
    "width": 1.83,
    "roof_height": 1.475,
    "wheelbase": 2.80,
    "track": 1.57,
    "axle_front_y": -1.40,
    "axle_rear_y": 1.40,
    "nose_y": -2.26,
    "tail_y": 2.39,
    "tire_radius": 0.34,
    "tire_width": 0.245,
    "arch_radius": 0.39,
    "well_inner_x": 0.62,
    "sill_z": 0.16,
    "subsurf_viewport": 1,
    "subsurf_render": 2,
    "render_res_x": 1280,
    "render_res_y": 720,
    "output_prefix": os.path.join(os.path.expanduser("~"), "veltara_stage1_"),
}


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def get_or_create_collection(name, parent=None):
    if name in bpy.data.collections:
        return bpy.data.collections[name]
    col = bpy.data.collections.new(name)
    if parent is None:
        bpy.context.scene.collection.children.link(col)
    else:
        parent.children.link(col)
    return col


def link_obj(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)


def add_mirror_mod(obj, bisect_x=True):
    mod = obj.modifiers.new(name="Mirror_X", type="MIRROR")
    mod.use_axis = (True, False, False)
    mod.use_bisect_axis = (bisect_x, False, False)
    mod.use_mirror_merge = True
    mod.merge_threshold = 0.002
    return mod


def add_subsurf_mod(obj):
    mod = obj.modifiers.new(name="Subsurf", type="SUBSURF")
    mod.levels = SCENE_CFG["subsurf_viewport"]
    mod.render_levels = SCENE_CFG["subsurf_render"]
    return mod


def interp_profile(points, y):
    if y <= points[0][0]:
        return points[0][1]
    if y >= points[-1][0]:
        return points[-1][1]
    for i in range(len(points) - 1):
        y0, z0 = points[i]
        y1, z1 = points[i + 1]
        if y0 <= y <= y1:
            t = (y - y0) / max(1e-6, (y1 - y0))
            s = 0.5 - 0.5 * math.cos(math.pi * t)
            return z0 + (z1 - z0) * s
    return points[-1][1]


def arch_cutout_z(y, axle_y, arch_r):
    """Exact circular arch height inside |y - axle_y| < arch_r; None outside."""
    dy = abs(y - axle_y)
    if dy >= arch_r:
        return None
    inside = max(0.0, arch_r * arch_r - dy * dy)
    return SCENE_CFG["tire_radius"] + math.sqrt(inside)


def build_stations_y():
    arch_r = SCENE_CFG["arch_radius"]
    base_stations = [
        -2.26, -2.19, -2.02, -1.84, -1.68, -1.56,
        -1.10, -0.91, -0.60, -0.29, 0.04, 0.38, 0.70, 1.03,
        1.72, 1.94, 2.14, 2.32, 2.39,
    ]
    arch_stations = []
    for axle_y in (SCENE_CFG["axle_front_y"], SCENE_CFG["axle_rear_y"]):
        arch_stations.append(round(axle_y - 0.40, 5))
        arch_stations.append(round(axle_y + 0.40, 5))
        for k in range(-5, 6):
            y = axle_y + (k / 5.0) * (arch_r * 0.995)
            arch_stations.append(round(y, 5))
    return sorted(set(base_stations + arch_stations))


def build_body_cage(col_body):
    """
    9-point cross-section loft at every station (same point count & meaning):
      0: centerline_low
      1: well_bottom (X = 0.62, Z = 0.16)
      2: well_top (inside arch: X = 0.62, Z = arch_z; outside: X halfway to sill, Z = sill_z)
      3: sill / arch_lip
      4: side_crease
      5: shoulder
      6: beltline
      7: roof_edge
      8: centerline_top
    """
    roof_curve = [
        (-2.26, 0.64),
        (-2.19, 0.77),
        (-1.55, 0.90),
        (-0.91, 1.04),
        (-0.29, 1.38),
        (0.38, 1.475),
        (1.03, 1.41),
        (1.94, 1.12),
        (2.32, 1.07),
        (2.39, 0.94),
    ]

    stations_y = build_stations_y()
    half_w = SCENE_CFG["width"] * 0.5
    sill_z = SCENE_CFG["sill_z"]
    well_x = SCENE_CFG["well_inner_x"]
    arch_r = SCENE_CFG["arch_radius"]

    bm = bmesh.new()
    crease_layer = bm.edges.layers.float.new("crease_edge")
    rings = []

    for y in stations_y:
        z_crown = interp_profile(roof_curve, y)

        if y < -1.80:
            t = (y - (-2.26)) / 0.46
            w_scale = 0.72 + 0.24 * max(0.0, min(1.0, t))
        elif y > 1.95:
            t = (2.39 - y) / 0.44
            w_scale = 0.76 + 0.20 * max(0.0, min(1.0, t))
        else:
            w_scale = 1.0

        cabin_t = 0.0
        if -0.91 <= y <= 1.94:
            if y < 0.38:
                t = (y - (-0.91)) / (0.38 - (-0.91))
            else:
                t = (1.94 - y) / (1.94 - 0.38)
            t = max(0.0, min(1.0, t))
            cabin_t = math.sin(0.5 * math.pi * t)

        belt_t = max(0.0, min(1.0, (y - (-1.5)) / 3.5))
        z_belt = 1.00 + 0.05 * belt_t

        arch_f = arch_cutout_z(y, SCENE_CFG["axle_front_y"], arch_r)
        arch_r_z = arch_cutout_z(y, SCENE_CFG["axle_rear_y"], arch_r)
        arch_z = None
        if arch_f is not None and arch_r_z is not None:
            arch_z = max(arch_f, arch_r_z)
        elif arch_f is not None:
            arch_z = arch_f
        elif arch_r_z is not None:
            arch_z = arch_r_z

        x_well = min(well_x, half_w * 0.92 * w_scale)
        z_well_bot = sill_z

        if y < -0.91:
            x_low = 0.0
            z_low = 0.14 if arch_z is None else sill_z
            z_sill = sill_z if arch_z is None else arch_z
            x_sill = half_w * 0.88 * w_scale if arch_z is None else half_w * 0.99 * w_scale
            x_crease = half_w * 0.96 * w_scale
            z_crease = 0.56 if arch_z is None else max(0.56, arch_z + 0.03)
            x_sh = half_w * w_scale
            z_sh = min(z_crown - 0.03, 0.82)
            x_belt = half_w * 0.95 * w_scale
            z_belt_pt = min(z_crown - 0.01, z_belt)
            x_roof = half_w * 0.62 * w_scale
            z_roof = z_crown
            x_top = 0.0
            z_top = z_crown
        elif y <= 1.94:
            x_low = 0.0
            z_low = sill_z
            z_sill = sill_z if arch_z is None else arch_z
            x_sill = half_w * 0.90 * w_scale if arch_z is None else half_w * 0.99 * w_scale
            x_crease = half_w * 0.98 * w_scale
            z_crease = 0.58 if arch_z is None else max(0.58, arch_z + 0.03)
            x_sh = half_w * w_scale
            z_sh = 0.85
            x_belt = half_w * 0.96 * w_scale
            z_belt_pt = z_belt
            x_roof = half_w * (0.64 - 0.12 * cabin_t) * w_scale
            z_roof = z_crown - 0.01
            x_top = 0.0
            z_top = z_crown
        else:
            x_low = 0.0
            z_low = 0.18
            z_sill = 0.22
            x_sill = half_w * 0.84 * w_scale
            x_crease = half_w * 0.94 * w_scale
            z_crease = 0.58
            x_sh = half_w * 0.97 * w_scale
            z_sh = min(z_crown - 0.03, 0.88)
            x_belt = half_w * 0.93 * w_scale
            z_belt_pt = min(z_crown - 0.01, z_belt)
            x_roof = half_w * 0.56 * w_scale
            z_roof = z_crown
            x_top = 0.0
            z_top = z_crown

        if arch_z is not None:
            x_well_top = x_well
            z_well_top = arch_z
        else:
            x_well_top = 0.5 * (x_well + x_sill)
            z_well_top = z_sill

        pts = [
            Vector((x_low, y, z_low)),
            Vector((x_well, y, z_well_bot)),
            Vector((x_well_top, y, z_well_top)),
            Vector((x_sill, y, z_sill)),
            Vector((x_crease, y, z_crease)),
            Vector((x_sh, y, z_sh)),
            Vector((x_belt, y, z_belt_pt)),
            Vector((x_roof, y, z_roof)),
            Vector((x_top, y, z_top)),
        ]
        rings.append([bm.verts.new(p) for p in pts])

    n_pts = len(rings[0])  # 9
    for i in range(len(rings) - 1):
        r0 = rings[i]
        r1 = rings[i + 1]
        for j in range(n_pts - 1):
            try:
                f = bm.faces.new((r0[j], r0[j + 1], r1[j + 1], r1[j]))
                f.smooth = True
            except ValueError:
                pass
        # Lengthwise creases along well_top (2), sill/arch_lip (3), side_crease (4), shoulder (5), beltline (6)
        for j in (2, 3, 4, 5, 6):
            edge = bm.edges.get((r0[j], r1[j]))
            if edge is not None:
                edge[crease_layer] = 0.65

    try:
        bm.faces.new(list(reversed(rings[0])))
        bm.faces.new(rings[-1])
    except ValueError:
        pass

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new("Body_Shell_Mesh")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Body_Shell", mesh)
    link_obj(obj, col_body)
    add_mirror_mod(obj, bisect_x=True)
    add_subsurf_mod(obj)
    return obj


def _get_world_bbox(obj, depsgraph):
    eval_obj = obj.evaluated_get(depsgraph)
    corners = [obj.matrix_world @ Vector(c) for c in eval_obj.bound_box]
    mins = Vector((min(v.x for v in corners), min(v.y for v in corners), min(v.z for v in corners)))
    maxs = Vector((max(v.x for v in corners), max(v.y for v in corners), max(v.z for v in corners)))
    return mins, maxs


def compensate_body_bbox(body_obj):
    """
    Adjust body width/length/height to match 1.83 x 4.65 with roof 1.475
    without shifting or distorting the front (-1.40) and rear (+1.40) arch centers.
    """
    depsgraph = bpy.context.evaluated_depsgraph_get()
    mins, maxs = _get_world_bbox(body_obj, depsgraph)

    cur_w = max(1e-6, maxs.x - mins.x)
    cur_l = max(1e-6, maxs.y - mins.y)
    cur_z_span = max(1e-6, maxs.z - mins.z)

    sx = SCENE_CFG["width"] / cur_w
    sy = SCENE_CFG["length"] / cur_l
    target_z_max = SCENE_CFG["roof_height"]
    target_z_span = max(1e-6, target_z_max - mins.z)
    sz = target_z_span / cur_z_span

    axle_f = SCENE_CFG["axle_front_y"]
    axle_r = SCENE_CFG["axle_rear_y"]
    arch_r = SCENE_CFG["arch_radius"]
    tire_r = SCENE_CFG["tire_radius"]
    half_tire_w = SCENE_CFG["tire_width"] * 0.5
    tire_inner_x = SCENE_CFG["track"] * 0.5 - half_tire_w

    bm = bmesh.new()
    bm.from_mesh(body_obj.data)
    for v in bm.verts:
        v.co.x *= sx
        if abs(v.co.y - axle_f) <= arch_r:
            v.co.y = axle_f + (v.co.y - axle_f) * min(1.0, sy)
        elif abs(v.co.y - axle_r) <= arch_r:
            v.co.y = axle_r + (v.co.y - axle_r) * min(1.0, sy)
        else:
            v.co.y *= sy

        v.co.z = target_z_max - (maxs.z - v.co.z) * sz

        # Guard against tire intersection near front/rear arches (including subsurf envelope)
        for ay in (axle_f, axle_r):
            dy = v.co.y - ay
            if abs(dy) < arch_r + 0.03 and v.co.x >= tire_inner_x - 0.03:
                dz = v.co.z - tire_r
                dist = math.hypot(dy, dz)
                min_clear = tire_r + 0.035
                if dist < min_clear and dist > 1e-6:
                    scale_r = min_clear / dist
                    v.co.y = ay + dy * scale_r
                    v.co.z = tire_r + dz * scale_r

    bm.to_mesh(body_obj.data)
    bm.free()
    body_obj.data.update()


def build_hollow_tire_mesh(name, r_outer, r_inner, width, tire_center_z, segments=36):
    """Hollow radial ring tire with explicit y = cos(a)*r and z = sin(a)*r + tire_center_z."""
    bm = bmesh.new()
    hw = width * 0.5
    outer_l, outer_r, inner_l, inner_r = [], [], [], []

    for i in range(segments):
        ang = (2.0 * math.pi * i) / segments
        ca = math.cos(ang)
        sa = math.sin(ang)
        y_out = ca * r_outer
        z_out = sa * r_outer + tire_center_z
        y_in = ca * r_inner
        z_in = sa * r_inner + tire_center_z

        outer_l.append(bm.verts.new((-hw, y_out, z_out)))
        outer_r.append(bm.verts.new(( hw, y_out, z_out)))
        inner_l.append(bm.verts.new((-hw, y_in, z_in)))
        inner_r.append(bm.verts.new(( hw, y_in, z_in)))

    for i in range(segments):
        ni = (i + 1) % segments
        bm.faces.new((outer_l[i], outer_r[i], outer_r[ni], outer_l[ni]))
        bm.faces.new((inner_r[i], inner_l[i], inner_l[ni], inner_r[ni]))
        bm.faces.new((inner_l[i], outer_l[i], outer_l[ni], inner_l[ni]))
        bm.faces.new((outer_r[i], inner_r[i], inner_r[ni], outer_r[ni]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    return mesh


def build_simple_wheels(col_wheels):
    half_track = SCENE_CFG["track"] * 0.5
    r_tire = SCENE_CFG["tire_radius"]
    w_tire = SCENE_CFG["tire_width"]
    center_z = r_tire  # 0.34 -> outer spans Z 0.00 to 0.68
    r_rim_outer = r_tire * 0.68
    r_rim_inner = r_tire * 0.22

    wheel_specs = [
        ("Wheel_FL", -half_track, SCENE_CFG["axle_front_y"]),
        ("Wheel_FR",  half_track, SCENE_CFG["axle_front_y"]),
        ("Wheel_RL", -half_track, SCENE_CFG["axle_rear_y"]),
        ("Wheel_RR",  half_track, SCENE_CFG["axle_rear_y"]),
    ]

    objs = []
    for name, wx, wy in wheel_specs:
        tire_mesh = build_hollow_tire_mesh(
            f"{name}_Tire_Mesh", r_tire, r_rim_outer, w_tire, center_z, segments=36
        )
        tire_obj = bpy.data.objects.new(name, tire_mesh)
        tire_obj.location = (wx, wy, 0.0)
        for p in tire_obj.data.polygons:
            p.use_smooth = True
        link_obj(tire_obj, col_wheels)
        objs.append(tire_obj)

        rim_mesh = build_hollow_tire_mesh(
            f"{name}_Rim_Mesh", r_rim_outer, r_rim_inner, w_tire * 0.55, center_z, segments=24
        )
        rim_obj = bpy.data.objects.new(f"{name}_Rim", rim_mesh)
        rim_obj.parent = tire_obj
        link_obj(rim_obj, col_wheels)

    return objs


def setup_check_cameras(col_cams):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 16
    scene.render.resolution_x = SCENE_CFG["render_res_x"]
    scene.render.resolution_y = SCENE_CFG["render_res_y"]

    cam_specs = [
        ("Cam_Front_Ortho", (0.0, -8.0, 0.75), 5.2),
        ("Cam_Side_Ortho",  (8.0,  0.0, 0.75), 5.6),
        ("Cam_Rear_Ortho",  (0.0,  8.0, 0.75), 5.2),
    ]

    cams = []
    for name, loc, ortho_scale in cam_specs:
        cam_data = bpy.data.cameras.new(name)
        cam_data.type = "ORTHO"
        cam_data.ortho_scale = ortho_scale
        cam_obj = bpy.data.objects.new(name, cam_data)
        cam_obj.location = loc
        direction = Vector((0.0, 0.0, 0.75)) - Vector(loc)
        cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
        link_obj(cam_obj, col_cams)
        cams.append(cam_obj)

    world = bpy.data.worlds.new("Studio_World")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.75, 0.75, 0.75, 1.0)
        bg.inputs["Strength"].default_value = 1.0

    for idx, cam in enumerate(cams):
        scene.camera = cam
        scene.render.filepath = f"{SCENE_CFG['output_prefix']}{idx}_{cam.name}.png"
        bpy.ops.render.render(write_still=True)

    return cams


def print_bounding_boxes(body_obj, wheels):
    depsgraph = bpy.context.evaluated_depsgraph_get()
    for w in wheels:
        mins, maxs = _get_world_bbox(w, depsgraph)
        size = maxs - mins
        print(
            f"{w.name} BBOX MIN=({mins.x:.3f}, {mins.y:.3f}, {mins.z:.3f}) "
            f"MAX=({maxs.x:.3f}, {maxs.y:.3f}, {maxs.z:.3f}) "
            f"SIZE=({size.x:.3f}, {size.y:.3f}, {size.z:.3f})"
        )

    b_mins, b_maxs = _get_world_bbox(body_obj, depsgraph)
    b_size = b_maxs - b_mins
    print(
        f"BODY BBOX MIN=({b_mins.x:.3f}, {b_mins.y:.3f}, {b_mins.z:.3f}) "
        f"MAX=({b_maxs.x:.3f}, {b_maxs.y:.3f}, {b_maxs.z:.3f}) "
        f"SIZE(W,L,H)=({b_size.x:.3f}, {b_size.y:.3f}, {b_size.z:.3f})"
    )


def main():
    reset_scene()
    col_body = get_or_create_collection("01_Body")
    col_wheels = get_or_create_collection("02_Wheels")
    col_cams = get_or_create_collection("99_Check_Cameras")

    body = build_body_cage(col_body)
    compensate_body_bbox(body)
    wheels = build_simple_wheels(col_wheels)
    setup_check_cameras(col_cams)
    print_bounding_boxes(body, wheels)


if __name__ == "__main__":
    main() 