# Blender 3.x / 4.x Python Script
# Project: Nha Khoa Ha Noi - Lao (Pakse 24-11)
# How to run: Open Blender -> Switch to 'Scripting' Tab -> New -> Paste & Run Script

import bpy
import os

# Clear existing objects in scene
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)

obj_file = r"C:\Users\Admin\.gemini\antigravity\scratch\3d_model_pakse_24_11\nha_khoa_pakse_24_11.obj"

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
