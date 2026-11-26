import os
import json
import math

out_dir = r"C:\Users\Admin\.gemini\antigravity\scratch\3d_model_pakse_24_11"
os.makedirs(out_dir, exist_ok=True)

# -------------------------------------------------------------
# 1. GENERATE OBJ & MTL 3D MODEL
# -------------------------------------------------------------
obj_path = os.path.join(out_dir, "nha_khoa_pakse_24_11.obj")
mtl_path = os.path.join(out_dir, "nha_khoa_pakse_24_11.mtl")

mtl_content = """# Material file for Nha Khoa Ha Noi - Lao (Pakse 24-11)
newmtl Wall_White
Ka 0.2 0.2 0.2
Kd 0.92 0.92 0.90
Ks 0.1 0.1 0.1
Ns 20
d 1.0

newmtl Floor_T1_Tiles
Ka 0.2 0.2 0.2
Kd 0.95 0.95 0.94
Ks 0.4 0.4 0.4
Ns 60
d 1.0

newmtl Floor_T2_Beige
Ka 0.2 0.2 0.2
Kd 0.88 0.85 0.80
Ks 0.2 0.2 0.2
Ns 30
d 1.0

newmtl Glass_Clear
Ka 0.1 0.1 0.1
Kd 0.85 0.90 0.95
Ks 0.9 0.9 0.9
Ns 100
d 0.35

newmtl Gold_Trim
Ka 0.3 0.25 0.1
Kd 0.85 0.70 0.30
Ks 0.8 0.7 0.4
Ns 80
d 1.0

newmtl Wood_Trim
Ka 0.2 0.15 0.1
Kd 0.55 0.35 0.20
Ks 0.2 0.2 0.2
Ns 25
d 1.0

newmtl Dental_Chair_Leather
Ka 0.2 0.15 0.1
Kd 0.75 0.60 0.45
Ks 0.3 0.3 0.3
Ns 40
d 1.0

newmtl Dental_Base_White
Ka 0.2 0.2 0.2
Kd 0.95 0.95 0.95
Ks 0.5 0.5 0.5
Ns 70
d 1.0

newmtl Chrome_Metal
Ka 0.3 0.3 0.3
Kd 0.85 0.85 0.85
Ks 0.95 0.95 0.95
Ns 120
d 1.0

newmtl Spa_Bed_Grey
Ka 0.2 0.2 0.2
Kd 0.80 0.78 0.75
Ks 0.1 0.1 0.1
Ns 15
d 1.0

newmtl Sofa_Fabric
Ka 0.2 0.2 0.2
Kd 0.88 0.86 0.82
Ks 0.1 0.1 0.1
Ns 10
d 1.0

newmtl Marble_Counter
Ka 0.2 0.2 0.2
Kd 0.92 0.90 0.86
Ks 0.5 0.5 0.5
Ns 50
d 1.0

newmtl Arched_Wall_Peach
Ka 0.2 0.18 0.15
Kd 0.92 0.78 0.65
Ks 0.2 0.2 0.2
Ns 25
d 1.0

newmtl TV_Screen
Ka 0.05 0.05 0.05
Kd 0.1 0.1 0.1
Ks 0.8 0.8 0.8
Ns 90
d 1.0
"""

with open(mtl_path, "w", encoding="utf-8") as f:
    f.write(mtl_content)

print(f"Written MTL to: {mtl_path}")

# Helper for building Wavefront OBJ mesh
class OBJBuilder:
    def __init__(self):
        self.vertices = []
        self.normals = []
        self.uvs = []
        self.faces = [] # list of (material, [(v_idx, uv_idx, n_idx), ...])
        self.current_material = "Wall_White"

    def set_material(self, mat_name):
        self.current_material = mat_name

    def add_vertex(self, x, y, z):
        self.vertices.append((x, y, z))
        return len(self.vertices)

    def add_box(self, x_min, y_min, z_min, x_max, y_max, z_max, mat_name=None):
        if mat_name:
            self.set_material(mat_name)
        
        # 8 corners
        v = [
            self.add_vertex(x_min, y_min, z_min), # 1: 000
            self.add_vertex(x_max, y_min, z_min), # 2: 100
            self.add_vertex(x_max, y_max, z_min), # 3: 110
            self.add_vertex(x_min, y_max, z_min), # 4: 010
            self.add_vertex(x_min, y_min, z_max), # 5: 001
            self.add_vertex(x_max, y_min, z_max), # 6: 101
            self.add_vertex(x_max, y_max, z_max), # 7: 111
            self.add_vertex(x_min, y_max, z_max)  # 8: 011
        ]
        
        # 6 faces (counter-clockwise)
        # Front (-Z)
        self.faces.append((self.current_material, [v[0], v[3], v[2], v[1]]))
        # Back (+Z)
        self.faces.append((self.current_material, [v[5], v[6], v[7], v[4]]))
        # Left (-X)
        self.faces.append((self.current_material, [v[4], v[7], v[3], v[0]]))
        # Right (+X)
        self.faces.append((self.current_material, [v[1], v[2], v[6], v[5]]))
        # Top (+Y)
        self.faces.append((self.current_material, [v[3], v[7], v[6], v[2]]))
        # Bottom (-Y)
        self.faces.append((self.current_material, [v[0], v[1], v[5], v[4]]))

    def add_cylinder(self, cx, cy, cz, radius, height, segments=12, mat_name=None):
        if mat_name:
            self.set_material(mat_name)
        bottom_pts = []
        top_pts = []
        for i in range(segments):
            angle = 2 * math.pi * i / segments
            x = cx + radius * math.cos(angle)
            z = cz + radius * math.sin(angle)
            bottom_pts.append(self.add_vertex(x, cy, z))
            top_pts.append(self.add_vertex(x, cy + height, z))
        
        c_bottom = self.add_vertex(cx, cy, cz)
        c_top = self.add_vertex(cx, cy + height, cz)
        
        for i in range(segments):
            next_i = (i + 1) % segments
            # Side quad
            self.faces.append((self.current_material, [bottom_pts[i], top_pts[i], top_pts[next_i], bottom_pts[next_i]]))
            # Top cap
            self.faces.append((self.current_material, [c_top, top_pts[i], top_pts[next_i]]))
            # Bottom cap
            self.faces.append((self.current_material, [c_bottom, bottom_pts[next_i], bottom_pts[i]]))

    def write_to_file(self, filepath, mtl_filename):
        with open(filepath, "w", encoding="utf-8") as f:
            f.write("# Nha Khoa Ha Noi - Lao 3D Model (Pakse 24-11)\n")
            f.write(f"mtllib {mtl_filename}\n\n")
            
            for v in self.vertices:
                f.write(f"v {v[0]:.4f} {v[1]:.4f} {v[2]:.4f}\n")
            
            f.write("\n")
            current_mat = None
            for mat, face in self.faces:
                if mat != current_mat:
                    current_mat = mat
                    f.write(f"usemtl {current_mat}\n")
                f.write("f " + " ".join(str(idx) for idx in face) + "\n")

builder = OBJBuilder()

# -------------------------------------------------------------
# BUILD ARCHITECTURAL GEOMETRY (TẦNG 1 & TẦNG 2)
# Coordinate system:
# X: Width (-4.0m to +4.0m, Total 8.0m)
# Z: Length (-9.0m [Front] to +9.0m [Back], Total 18.0m)
# Y: Height (T1: 0 to 3.2m, T2: 3.2 to 6.4m)
# -------------------------------------------------------------

# --- FLOOR SLABS ---
# Tầng 1 Floor Slab
builder.add_box(-4.2, -0.2, -9.2, 4.2, 0.0, 9.2, "Floor_T1_Tiles")
# Tầng 2 Floor Slab
builder.add_box(-4.2, 3.2, -9.2, 4.2, 3.4, 9.2, "Floor_T2_Beige")

# --- EXTERIOR WALLS TẦNG 1 (H = 2.8m, Y from 0 to 2.8) ---
H1 = 2.8
# Left wall (X = -4.0, thickness 0.2)
builder.add_box(-4.1, 0, -9.0, -3.9, H1, 9.0, "Wall_White")
# Right wall (X = +4.0, thickness 0.2)
builder.add_box(3.9, 0, -9.0, 4.1, H1, 9.0, "Wall_White")
# Back wall (Z = +9.0, thickness 0.2)
builder.add_box(-4.0, 0, 8.9, 4.0, H1, 9.1, "Wall_White")
# Front wall (Z = -9.0): Glass facade with double doors
builder.add_box(-4.0, 0, -9.05, 4.0, H1, -8.95, "Glass_Clear")
# Gold framework around entrance
builder.add_box(-4.0, 0, -9.08, -3.9, H1, -8.92, "Gold_Trim")
builder.add_box(3.9, 0, -9.08, 4.0, H1, -8.92, "Gold_Trim")
builder.add_box(-4.0, H1-0.1, -9.08, 4.0, H1, -8.92, "Gold_Trim")

# --- INTERIOR WALLS TẦNG 1 ---
# Wall separating Sảnh from Mid area (Z = -2.0)
# Left side: Glass partition into Clinic Room T1 (X: -4.0 to -0.8)
builder.add_box(-4.0, 0, -2.05, -0.8, H1, -1.95, "Glass_Clear")
builder.add_box(-0.85, 0, -2.08, -0.75, H1, -1.92, "Gold_Trim")
# Right side: Glass partition into Consultation Room T1 (X: 0.8 to 4.0)
builder.add_box(0.8, 0, -2.05, 4.0, H1, -1.95, "Glass_Clear")
builder.add_box(0.75, 0, -2.08, 0.85, H1, -1.92, "Gold_Trim")

# Corridor walls (Z: -2.0 to 2.5)
# Left corridor wall (X = -0.8)
builder.add_box(-0.9, 0, -2.0, -0.7, H1, 2.5, "Wall_White")
# Right corridor wall (X = +0.8)
builder.add_box(0.7, 0, -2.0, 0.9, H1, 1.0, "Wall_White")

# Wall behind Consultation Room / front of Stairs (Z = 1.0, X: 0.8 to 4.0)
builder.add_box(0.8, 0, 0.9, 4.0, H1, 1.1, "Wall_White")

# Wall separating Clinic T1 from Meeting Room (Z = 2.5, X: -4.0 to -0.8)
builder.add_box(-4.0, 0, 2.4, -0.8, H1, 2.6, "Wall_White")

# Wall separating Stairs from CT Room (Z = 4.5, X: 0.8 to 4.0)
builder.add_box(0.8, 0, 4.4, 4.0, H1, 4.6, "Wall_White")

# Wall separating CT Room from corridor (X = 0.8, Z: 4.5 to 9.0)
builder.add_box(0.7, 0, 4.5, 0.9, H1, 9.0, "Wall_White")

# Wall between Meeting Room and Corridor (X = -0.8, Z: 2.5 to 9.0)
builder.add_box(-0.9, 0, 2.5, -0.7, H1, 9.0, "Wall_White")

# --- STAIRCASE (X: 0.8 to 3.8, Z: 1.1 to 4.4) ---
for step in range(12):
    y_step = step * (3.2 / 12)
    z_step = 1.1 + step * (3.3 / 12)
    builder.add_box(0.9, y_step, z_step, 3.8, y_step + (3.2 / 12), z_step + (3.3 / 12), "Marble_Counter")

# --- FURNITURE TẦNG 1 ---
# 1. Front Desk (Curved Reception Counter): X ~ 2.2, Z ~ -5.0
builder.add_box(1.0, 0, -5.8, 3.5, 1.1, -4.8, "Marble_Counter")
builder.add_box(1.8, 0.2, -4.78, 2.7, 0.9, -4.74, "Gold_Trim") # Tooth shield emblem
# Backlit wall behind front desk
builder.add_box(1.0, 0, -3.95, 3.8, 2.6, -3.85, "Arched_Wall_Peach")
# Sofa in waiting area (X: -3.5 to -1.5, Z: -6.5 to -5.5)
builder.add_box(-3.6, 0, -6.5, -1.5, 0.45, -5.7, "Sofa_Fabric")
builder.add_box(-3.6, 0.45, -6.5, -3.4, 0.85, -5.7, "Sofa_Fabric")
# Coffee table
builder.add_box(-2.8, 0, -5.2, -2.0, 0.4, -4.4, "Marble_Counter")
# 2 Cafe-style tables
builder.add_cylinder(-3.0, 0, -3.5, 0.45, 0.75, 12, "Marble_Counter")
builder.add_cylinder(-1.8, 0, -3.5, 0.45, 0.75, 12, "Marble_Counter")

# 2. Dental Chair in Clinic T1 (X ~ -2.5, Z ~ 0.5)
def add_dental_chair(b, cx, cy, cz, rot_deg=0):
    # Base
    b.add_box(cx - 0.4, cy, cz - 0.7, cx + 0.4, cy + 0.15, cz + 0.7, "Dental_Base_White")
    # Hydraulic Column
    b.add_cylinder(cx, cy + 0.15, cz, 0.12, 0.35, 8, "Chrome_Metal")
    # Seat
    b.add_box(cx - 0.35, cy + 0.5, cz - 0.3, cx + 0.35, cy + 0.65, cz + 0.4, "Dental_Chair_Leather")
    # Backrest (inclined)
    b.add_box(cx - 0.32, cy + 0.6, cz + 0.4, cx + 0.32, cy + 0.95, cz + 0.9, "Dental_Chair_Leather")
    # Headrest
    b.add_box(cx - 0.18, cy + 0.95, cz + 0.9, cx + 0.18, cy + 1.05, cz + 1.1, "Dental_Chair_Leather")
    # Legrest
    b.add_box(cx - 0.32, cy + 0.35, cz - 0.8, cx + 0.32, cy + 0.55, cz - 0.3, "Dental_Chair_Leather")
    # Unit Arm & Light
    b.add_cylinder(cx + 0.45, cy + 0.2, cz + 0.2, 0.05, 1.3, 8, "Dental_Base_White")
    b.add_box(cx + 0.25, cy + 1.45, cz - 0.1, cx + 0.55, cy + 1.55, cz + 0.2, "Gold_Trim")
    # Doctor Stool
    b.add_cylinder(cx - 0.65, cy + 0.45, cz + 0.3, 0.22, 0.1, 8, "Dental_Chair_Leather")

add_dental_chair(builder, -2.4, 0, 0.5)

# 3. Consultation Room T1: Desk + Chairs
builder.add_box(1.5, 0, -0.8, 3.2, 0.75, 0.0, "Wood_Trim")
builder.add_box(2.0, 0, 0.2, 2.7, 0.9, 0.7, "Dental_Chair_Leather") # Doctor chair
# TV on wall
builder.add_box(1.2, 1.2, -1.98, 2.6, 2.0, -1.92, "TV_Screen")

# 4. CT Machine in X-Ray Room (X ~ 2.4, Z ~ 6.5)
builder.add_box(2.0, 0, 6.2, 2.8, 0.1, 6.8, "Dental_Base_White")
builder.add_cylinder(2.4, 0.1, 6.5, 0.15, 1.8, 8, "Dental_Base_White")
builder.add_box(1.8, 1.3, 6.2, 3.0, 1.5, 6.8, "Chrome_Metal")

# 5. Meeting Room T1 (X ~ -2.4, Z ~ 5.5)
builder.add_box(-3.5, 0, 4.0, -1.3, 0.75, 7.5, "Wood_Trim") # Long meeting table
# Executive desk behind
builder.add_box(-3.5, 0, 7.8, -1.3, 0.75, 8.6, "Wood_Trim")
builder.add_box(-2.8, 1.2, 8.85, -1.8, 2.0, 8.92, "TV_Screen")

# --- TẦNG 2 WALLS (H2 = 2.8m, Y from 3.4 to 6.2) ---
Y2 = 3.4
H2 = 2.8

# Exterior Walls T2
builder.add_box(-4.1, Y2, -9.0, -3.9, Y2 + H2, 9.0, "Wall_White")
builder.add_box(3.9, Y2, -9.0, 4.1, Y2 + H2, 9.0, "Wall_White")
builder.add_box(-4.0, Y2, 8.9, 4.0, Y2 + H2, 9.1, "Wall_White")
builder.add_box(-4.0, Y2, -9.05, 4.0, Y2 + H2, -8.95, "Wall_White")

# Central Corridor Walls T2 (X: -0.8 to +0.8, open passage)
# Left corridor wall (separating corridor from Spa side: X = -0.8)
builder.add_box(-0.9, Y2, -9.0, -0.7, Y2 + H2, 9.0, "Wall_White")
# Right corridor wall (separating corridor from Dental side: X = +0.8)
builder.add_box(0.7, Y2, -9.0, 0.9, Y2 + H2, 1.1, "Wall_White")
builder.add_box(0.7, Y2, 4.5, 0.9, Y2 + H2, 9.0, "Wall_White")

# Partitions Spa Side (Left, X: -4.0 to -0.8)
# Wall between Thẩm Mỹ and Spa (Z = -4.5)
builder.add_box(-4.0, Y2, -4.6, -0.8, Y2 + H2, -4.4, "Wall_White")
# Wall between Spa and Lounge (Z = 0.0)
builder.add_box(-4.0, Y2, -0.1, -0.8, Y2 + H2, 0.1, "Wall_White")
# Wall between Lounge and Bedroom (Z = 5.0)
builder.add_box(-4.0, Y2, 4.9, -0.8, Y2 + H2, 5.1, "Wall_White")

# Partitions Dental Side (Right, X: 0.8 to 4.0)
# Wall between RHM and WC (Z = -4.5)
builder.add_box(0.8, Y2, -4.6, 4.0, Y2 + H2, -4.4, "Wall_White")
# Wall between WC and Sterilization (Z = -2.0)
builder.add_box(0.8, Y2, -2.1, 4.0, Y2 + H2, -1.9, "Wall_White")
# Wall between Sterilization and Stairs (Z = 1.1)
builder.add_box(0.8, Y2, 1.0, 4.0, Y2 + H2, 1.2, "Wall_White")
# Wall between Stairs and Implant (Z = 4.5)
builder.add_box(0.8, Y2, 4.4, 4.0, Y2 + H2, 4.6, "Wall_White")

# --- FURNITURE TẦNG 2 ---
# 1. Phòng Thẩm Mỹ (2 Reclining Chairs: X: -3.0 and -1.8, Z: -6.8)
builder.add_box(-3.3, Y2, -7.3, -2.7, Y2 + 0.65, -6.3, "Dental_Chair_Leather")
builder.add_box(-2.1, Y2, -7.3, -1.5, Y2 + 0.65, -6.3, "Dental_Chair_Leather")

# 2. Phòng Spa (2 Massage Beds: X: -3.0 and -1.8, Z: -2.3)
builder.add_box(-3.4, Y2, -3.2, -2.6, Y2 + 0.7, -1.4, "Spa_Bed_Grey")
builder.add_box(-2.2, Y2, -3.2, -1.4, Y2 + 0.7, -1.4, "Spa_Bed_Grey")
# Floral Accent Wall at Z = 0.0
builder.add_box(-3.9, Y2, -0.15, -0.9, Y2 + 2.6, -0.05, "Arched_Wall_Peach")

# 3. Lounge Spa: Sofa + Makeup counter
builder.add_box(-3.8, Y2, 1.5, -2.0, Y2 + 0.45, 2.3, "Sofa_Fabric")
builder.add_box(-1.5, Y2, 0.3, -0.85, Y2 + 0.8, 3.8, "Marble_Counter") # Makeup desk with 3 mirrors

# 4. Phòng Ngủ: Double Bed (X ~ -2.4, Z ~ 7.0)
builder.add_box(-3.4, Y2, 6.0, -1.6, Y2 + 0.55, 8.0, "Sofa_Fabric")
builder.add_box(-3.8, Y2, 8.2, -1.0, Y2 + 2.4, 8.8, "Wood_Trim") # Wardrobe

# 5. Phòng Răng Hàm Mặt T2: Dental Chair + Peach Arched Feature Wall (Updated 24-11!)
add_dental_chair(builder, 2.4, Y2, -6.8)
# Arched Feature Wall (Updated: Peach tone + TV, no more "for Vietnamese" slogan)
builder.add_box(1.2, Y2, -8.85, 3.6, Y2 + 2.5, -8.75, "Arched_Wall_Peach")
builder.add_box(1.8, Y2 + 1.2, -8.72, 3.0, Y2 + 2.0, -8.68, "TV_Screen")

# 6. Phòng Vô Trùng: L-shaped Counter + Autoclave
builder.add_box(1.0, Y2, -1.8, 3.8, Y2 + 0.85, -1.2, "Marble_Counter")
builder.add_box(3.2, Y2, -1.2, 3.8, Y2 + 0.85, 0.8, "Marble_Counter")
builder.add_box(1.5, Y2 + 0.85, -1.7, 2.1, Y2 + 1.35, -1.3, "Dental_Base_White") # Autoclave unit
builder.add_box(2.3, Y2 + 0.85, -1.7, 3.0, Y2 + 1.45, -1.3, "Chrome_Metal") # UV Cabinet

# 7. Phòng Phẫu Thuật Implant T2: Dental Surgical Chair + Overhead Surgical Lamp
add_dental_chair(builder, 2.4, Y2, 6.8)
builder.add_cylinder(2.4, Y2 + 2.6, 6.8, 0.45, 0.1, 16, "Chrome_Metal") # Surgical light

# Write OBJ file
builder.write_to_file(obj_path, "nha_khoa_pakse_24_11.mtl")
print(f"Generated OBJ model with {len(builder.vertices)} vertices, {len(builder.faces)} faces at: {obj_path}")

# -------------------------------------------------------------
# 2. GENERATE STANDALONE BLENDER PYTHON SCRIPT
# -------------------------------------------------------------
blender_script_path = os.path.join(out_dir, "nha_khoa_pakse_blender.py")
blender_content = f"""# Blender 3.x / 4.x Python Script
# Project: Nha Khoa Ha Noi - Lao (Pakse 24-11)
# How to run: Open Blender -> Switch to 'Scripting' Tab -> New -> Paste & Run Script

import bpy
import os

# Clear existing objects in scene
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)

obj_file = r"{obj_path}"

if os.path.exists(obj_file):
    if hasattr(bpy.ops.wm, 'obj_import'):
        bpy.ops.wm.obj_import(filepath=obj_file)
    else:
        bpy.ops.import_scene.obj(filepath=obj_file)
    print("Successfully imported Nha Khoa Pakse 24-11 OBJ model!")
else:
    print("OBJ file not found at:", obj_file)

# Setup Sunlight
sun_data = bpy.data.lights.new(name="Sunlight", type='SUN')
sun_data.energy = 3.5
sun_data.color = (1.0, 0.98, 0.92)
sun_obj = bpy.data.objects.new(name="Sunlight", object_data=sun_data)
bpy.context.collection.objects.link(sun_obj)
sun_obj.rotation_euler = (0.785, 0.35, 0.6)

# Setup Camera
cam_data = bpy.data.cameras.new(name="Architectural_Camera")
cam_data.lens = 28
cam_obj = bpy.data.objects.new(name="Architectural_Camera", object_data=cam_data)
bpy.context.collection.objects.link(cam_obj)
cam_obj.location = (-12.0, -18.0, 14.0)
cam_obj.rotation_euler = (0.95, 0.0, -0.6)
bpy.context.scene.camera = cam_obj

print("Setup completed successfully. Ready for Eevee/Cycles rendering.")
"""

with open(blender_script_path, "w", encoding="utf-8") as f:
    f.write(blender_content)
print(f"Written Blender Script to: {blender_script_path}")

print("Phase 1 completed. Moving to Phase 2 (Interactive Three.js Web Viewer)...")
