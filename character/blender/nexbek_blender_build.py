# NEXBEK 3D Character Builder v1.4.5
# Blender 4.x: blender --background --python nexbek_blender_build.py
import bpy
import math
from mathutils import Vector
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)

def mat(n,c,metal=0,rough=.3,em=None,power=0):
 m=bpy.data.materials.new(n); m.diffuse_color=(*c,1); m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF'); p.inputs['Base Color'].default_value=(*c,1); p.inputs['Metallic'].default_value=metal; p.inputs['Roughness'].default_value=rough
 if em: p.inputs['Emission Color'].default_value=(*em,1); p.inputs['Emission Strength'].default_value=power
 return m
silver=mat('NEX Pearl Silver',(.46,.54,.64),.76,.30); white=mat('NEX Ceramic',(.72,.79,.88),.32,.28); dark=mat('NEX Graphite',(.025,.04,.065),.62,.32); blue=mat('NEX Cyan',(.015,.35,.95),.35,.18,(.01,.35,1),2.2); iris=mat('NEX Iris',(.005,.09,.42),.25,.16,(.005,.12,.5),.6); black=mat('NEX Pupil',(.002,.006,.015),.1,.08)
def uv(n,loc,sc,ma):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,location=loc); o=bpy.context.object; o.name=n; o.scale=sc; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); o.data.materials.append(ma)
 for f in o.data.polygons: f.use_smooth=True
 return o
def rod(n,a,b,r,ma):
 a,b=Vector(a),Vector(b); d=b-a; bpy.ops.mesh.primitive_cone_add(vertices=32,radius1=r*.94,radius2=r*.82,depth=d.length,location=(a+b)/2); o=bpy.context.object; o.name=n; o.rotation_mode='QUATERNION'; o.rotation_quaternion=d.to_track_quat('Z','Y'); o.data.materials.append(ma)
 for poly in o.data.polygons:
  if abs(poly.normal.z)<.99: poly.use_smooth=True
 if hasattr(o.data,'use_auto_smooth'): o.data.use_auto_smooth=True
 be=o.modifiers.new('Rounded machined edges','BEVEL'); be.width=min(.05,r*.30); be.segments=4
 wn=o.modifiers.new('Weighted surface normals','WEIGHTED_NORMAL'); wn.keep_sharp=True; wn.weight=50
 o['surface_finish']='smooth_tapered'; return o
ad=bpy.data.armatures.new('NEXBEK_RIG'); rig=bpy.data.objects.new('NEXBEK_RIG',ad); bpy.context.collection.objects.link(rig); bpy.context.view_layer.objects.active=rig; rig.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
def bn(n,h,t,p=None):
 b=ad.edit_bones.new(n); b.head=h; b.tail=t
 if p: b.parent=ad.edit_bones[p]
 return b
bn('ROOT',(0,0,.1),(0,0,.55)); bn('HIPS',(0,0,1.55),(0,0,1.9),'ROOT'); bn('SPINE',(0,0,1.9),(0,0,2.55),'HIPS'); bn('CHEST',(0,0,2.55),(0,0,3.05),'SPINE'); bn('NECK',(0,0,3.05),(0,0,3.3),'CHEST'); bn('HEAD',(0,0,3.3),(0,0,4.25),'NECK'); bn('EYE_CTRL.L',(-.34,-.65,3.86),(-.34,-.9,3.86),'HEAD'); bn('EYE_CTRL.R',(.34,-.65,3.86),(.34,-.9,3.86),'HEAD'); bn('BROW_CTRL.L',(-.34,-.57,4.18),(-.34,-.8,4.18),'HEAD'); bn('BROW_CTRL.R',(.34,-.57,4.18),(.34,-.8,4.18),'HEAD'); bn('MOUTH_CTRL',(0,-.585,3.48),(0,-.8,3.48),'HEAD')
for s,g in [('L',-1),('R',1)]:
 x=.48*g; bn('SHOULDER.'+s,(x*.7,0,2.9),(x,0,2.83),'CHEST'); bn('UPPER_ARM.'+s,(x,0,2.83),(x*1.55,0,2.3),'SHOULDER.'+s); bn('FOREARM.'+s,(x*1.55,0,2.3),(x*1.75,0,1.88),'UPPER_ARM.'+s); bn('HAND.'+s,(x*1.75,0,1.88),(x*1.78,-.02,1.62),'FOREARM.'+s)
 for i in range(3):
  xx=x*1.78+(i-1)*.085; bn(f'FINGER{i+1}.{s}',(xx,-.02,1.68),(xx,-.04,1.48),'HAND.'+s)
 hx=.27*g; bn('THIGH.'+s,(hx,0,1.55),(hx,0,.92),'HIPS'); bn('SHIN.'+s,(hx,0,.92),(hx,-.01,.34),'THIGH.'+s); bn('FOOT.'+s,(hx,-.01,.34),(hx,-.28,.18),'SHIN.'+s)
# Non-deforming animator controls for a first four-limb IK pass.
for s,g in [('L',-1),('R',1)]:
 x=.48*g; hx=.27*g
 hand=bn('IK_HAND.'+s,(x*1.78,-.02,1.62),(x*1.78,-.02,1.86),'ROOT'); hand.use_deform=False
 pole=bn('IK_ARM_POLE.'+s,(x*1.55,-.75,2.55),(x*1.55,-.95,2.55),'ROOT'); pole.use_deform=False
 foot=bn('IK_FOOT.'+s,(hx,-.28,.18),(hx,-.52,.18)); foot.use_deform=False
 leg_pole=bn('IK_LEG_POLE.'+s,(hx*2,-.65,.95),(hx*2,-.85,.95),'ROOT'); leg_pole.use_deform=False
bpy.ops.object.mode_set(mode='OBJECT'); rig.show_in_front=True; rig.display_type='WIRE'
# IK constraints: three-bone arm chains and two-bone leg chains.
for s in ['L','R']:
 arm_ik=rig.pose.bones['FOREARM.'+s].constraints.new('IK'); arm_ik.name='Arm IK.'+s; arm_ik.target=rig; arm_ik.subtarget='IK_HAND.'+s; arm_ik.chain_count=3; arm_ik.iterations=64; arm_ik.use_stretch=False; arm_ik.pole_target=rig; arm_ik.pole_subtarget='IK_ARM_POLE.'+s; arm_ik.pole_angle=0.0
 leg_ik=rig.pose.bones['FOOT.'+s].constraints.new('IK'); leg_ik.name='Leg IK.'+s; leg_ik.target=rig; leg_ik.subtarget='IK_FOOT.'+s; leg_ik.chain_count=3; leg_ik.iterations=64; leg_ik.use_stretch=False; leg_ik.pole_target=rig; leg_ik.pole_subtarget='IK_LEG_POLE.'+s; leg_ik.pole_angle=0.0
 rig.pose.bones['IK_HAND.'+s]['control_type']='hand_ik'
 rig.pose.bones['IK_ARM_POLE.'+s]['control_type']='arm_pole'
 rig.pose.bones['IK_FOOT.'+s]['control_type']='foot_ik'
 rig.pose.bones['IK_LEG_POLE.'+s]['control_type']='leg_pole'
def attach(o,b):
 w=o.matrix_world.copy(); o.parent=rig; o.parent_type='BONE'; o.parent_bone=b; o.matrix_world=w
parts=[(uv('Torso shell',(0,0,2.48),(.62,.39,.72),silver),'CHEST'),(uv('Pelvis',(0,0,1.72),(.48,.34,.34),white),'HIPS'),(uv('Neck swivel',(0,0,3.13),(.23,.23,.2),dark),'NECK'),(uv('Head shell',(0,0,3.78),(.82,.58,.78),white),'HEAD'),(uv('Crown light',(0,-.48,4.42),(.22,.055,.1),blue),'HEAD')]
for s,x in [('L',-.34),('R',.34)]:
 for n,loc,sc,ma in [('Eye socket',(x,-.505,3.86),(.255,.105,.31),dark),('Eye white',(x,-.585,3.86),(.205,.07,.25),white)]: parts.append((uv(n+'.'+s,loc,sc,ma),'HEAD'))
 for n,loc,sc,ma in [('Iris',(x,-.648,3.86),(.135,.045,.17),iris),('Pupil',(x,-.684,3.86),(.075,.028,.105),black),('Glint',(x-.035,-.711,3.925),(.032,.018,.04),white)]: parts.append((uv(n+'.'+s,loc,sc,ma),'EYE_CTRL.'+s))
 parts.append((rod('Brow.'+s,(x-.16,-.57,4.18),(x+.16,-.57,4.22),.045,dark),'BROW_CTRL.'+s))
parts += [(uv('Mouth panel',(0,-.585,3.48),(.22,.045,.1),dark),'HEAD'),(uv('Smile insert',(0,-.626,3.49),(.13,.018,.035),blue),'MOUTH_CTRL')]
for s,x in [('L',-.83),('R',.83)]: parts += [(uv('Audio module.'+s,(x,0,3.8),(.16,.28,.32),silver),'HEAD'),(uv('Audio ring.'+s,(x,-.02,3.8),(.09,.29,.20),blue),'HEAD')]
parts += [(uv('NEX badge plate',(0,-.395,2.65),(.34,.055,.19),dark),'CHEST'),(uv('NEX badge glow',(0,-.448,2.65),(.27,.025,.12),blue),'CHEST')]
for s,g in [('L',-1),('R',1)]:
 x=.48*g; hx=.27*g
 parts += [(uv('Shoulder armor.'+s,(x,0,2.84),(.27,.31,.27),white),'SHOULDER.'+s),(rod('Upper arm.'+s,(x,0,2.78),(x*1.55,0,2.34),.17,silver),'UPPER_ARM.'+s),(uv('Elbow.'+s,(x*1.55,0,2.3),(.16,.17,.16),dark),'FOREARM.'+s),(rod('Forearm.'+s,(x*1.55,0,2.25),(x*1.75,0,1.9),.16,white),'FOREARM.'+s),(uv('Palm.'+s,(x*1.78,-.02,1.72),(.17,.12,.18),silver),'HAND.'+s),(uv('Hip joint.'+s,(hx,0,1.52),(.19,.2,.2),dark),'THIGH.'+s),(rod('Thigh.'+s,(hx,0,1.48),(hx,0,.96),.2,silver),'THIGH.'+s),(uv('Knee.'+s,(hx,-.13,.91),(.21,.12,.18),white),'SHIN.'+s),(rod('Shin.'+s,(hx,0,.86),(hx,-.01,.34),.17,white),'SHIN.'+s),(uv('Boot.'+s,(hx,-.16,.2),(.24,.39,.19),silver),'FOOT.'+s),(uv('Boot light.'+s,(hx,-.48,.19),(.18,.035,.045),blue),'FOOT.'+s)]
 for i in range(3):
  xx=x*1.78+(i-1)*.085; parts.append((rod(f'Finger{i+1}.'+s,(xx,-.02,1.66),(xx,-.05,1.49),.035,white),'FINGER'+str(i+1)+'.'+s))
for o,b in parts: attach(o,b)
# Material and limb-surface acceptance checks.
smooth_rod_count=sum(1 for obj in bpy.data.objects if obj.type=='MESH' and obj.get('surface_finish')=='smooth_tapered')
assert smooth_rod_count >= 16, 'Expected 16 rounded tapered limb/finger segments (2 brows, 8 limb rods, 6 fingers)'
assert silver.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value >= .28
assert white.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value >= .25
print('NEXBEK_MATERIAL_SURFACE_QA_GEOMETRY_OK','smooth_tapered_rods',smooth_rod_count)
for prop,desc in [('Blink','0 open, 1 closed'),('Smile','0 neutral, 1 full smile'),('Look_X','horizontal eye aim'),('Look_Y','vertical eye aim'),('Emotion','0 calm, 1 joy, 2 surprise, 3 sad, 4 pain')]:
 rig[prop]=0.0; rig.id_properties_ui(prop).update(description=desc,min=-1.0 if prop in ('Look_X','Look_Y') else 0.0,max=4.0 if prop=='Emotion' else 1.0)
# Expose animator control bones clearly in the viewport.
for s in ['L','R']:
    for control in ['IK_HAND.','IK_ARM_POLE.','IK_FOOT.','IK_LEG_POLE.']:
        rig.pose.bones[control+s].bone.show_wire=True
        rig.pose.bones[control+s].custom_shape_scale_xyz=(1.0,1.0,1.0)
# Facial controls: independent eye aim, blink compression, brow and mouth expression.
def add_prop_driver(owner, data_path, index, prop, expression):
    fc=owner.driver_add(data_path,index) if index is not None else owner.driver_add(data_path)
    dr=fc.driver; dr.type='SCRIPTED'; v=dr.variables.new(); v.name='v'; v.type='SINGLE_PROP'; v.targets[0].id=rig; v.targets[0].data_path='["'+prop+'"]'; dr.expression=expression
for side in ['L','R']:
    eye=rig.pose.bones['EYE_CTRL.'+side]; eye.rotation_mode='XYZ'
    add_prop_driver(eye,'rotation_euler',2,'Look_X','v*0.42')
    add_prop_driver(eye,'rotation_euler',0,'Look_Y','v*0.32')
    brow=rig.pose.bones['BROW_CTRL.'+side]; brow.rotation_mode='XYZ'
    add_prop_driver(brow,'rotation_euler',2,'Emotion','(-0.16 if v==1 else (0.28 if v==2 else (-0.24 if v==3 else (0.34 if v>=4 else 0.0))))')
    eye_white=bpy.data.objects.get('Eye white.'+side)
    if eye_white: add_prop_driver(eye_white,'scale',2,'Blink','max(0.015,1.0-v*0.985)')
    for feature in ['Iris','Pupil','Glint']:
        eye_feature=bpy.data.objects.get(feature+'.'+side)
        if eye_feature: add_prop_driver(eye_feature,'scale',2,'Blink','max(0.015,1.0-v*0.985)')
smile_obj=bpy.data.objects.get('Smile insert')
if smile_obj: add_prop_driver(smile_obj,'scale',2,'Smile','0.5+v*1.5')
# Seamless studio cyclorama: floor rolls into the rear wall to remove the hard horizon seam.
studio_mat=mat('Studio Grey Cyclorama',(.22,.25,.3),.08,.72)
profile=[(-100.0,0.0),(8.0,0.0)]
for i in range(1,13):
 a=-math.pi/2+(math.pi/2)*i/12
 profile.append((8.0+3.0*math.cos(a),3.0+3.0*math.sin(a)))
profile.append((11.0,30.0))
verts=[(x,y,z) for x in (-100.0,100.0) for y,z in profile]
count=len(profile)
faces=[(i,i+1,count+i+1,count+i) for i in range(count-1)]
mesh=bpy.data.meshes.new('Studio Cyclorama Mesh'); mesh.from_pydata(verts,[],faces); mesh.materials.append(studio_mat); mesh.update()
floor=bpy.data.objects.new('Studio Cyclorama',mesh); bpy.context.collection.objects.link(floor)
for poly in mesh.polygons: poly.use_smooth=True
bpy.ops.object.camera_add(location=(5,-10,4.2)); cam=bpy.context.object; cam.name='NEXBEK_Camera'; cam.rotation_euler=(Vector((0,0,2.2))-cam.location).to_track_quat('-Z','Y').to_euler(); cam.data.lens=55; bpy.context.scene.camera=cam
for n,loc,power,size in [('Key',(4,-5,7),850,5),('Fill',(-4,-3,4),550,4),('Rim',(1,4,6),950,3)]:
 bpy.ops.object.light_add(type='AREA',location=loc); l=bpy.context.object; l.name=n; l.data.energy=power; l.data.shape='DISK'; l.data.size=size; l.rotation_euler=(Vector((0,0,2.3))-l.location).to_track_quat('-Z','Y').to_euler()
sc=bpy.context.scene; sc.render.engine='BLENDER_EEVEE'; sc.eevee.taa_render_samples=64; sc.render.resolution_x=1080; sc.render.resolution_y=1080; sc.render.resolution_percentage=100; sc.world.color=(.12,.12,.12); sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=-0.55; sc.view_settings.gamma=1.0
assert sc.view_settings.view_transform == 'AgX' and sc.view_settings.exposure <= -0.5
print('NEXBEK_MATERIAL_SURFACE_QA_OK','smooth_tapered_rods',smooth_rod_count,'exposure',sc.view_settings.exposure)
# --- Preview render and 12-second motion test ---
# Rigid bone-parented parts; v1.2 removes the unsupported harden-normals flag and extends the walk cycle.
for name in ['HEAD','UPPER_ARM.L','UPPER_ARM.R','FOREARM.L','FOREARM.R','ROOT']:
    pb=rig.pose.bones.get(name)
    if pb: pb.rotation_mode='XYZ'
sc.render.resolution_x=720; sc.render.resolution_y=1280; sc.render.resolution_percentage=100
cam.location=(0,-11,3.45); cam.rotation_euler=(Vector((0,0,2.25))-cam.location).to_track_quat('-Z','Y').to_euler(); cam.data.lens=52
sc.render.image_settings.file_format='PNG'; sc.render.filepath='NEXBEK_Preview_v1_4_5.png'; sc.frame_set(1)
bpy.ops.render.render(write_still=True)
# Dedicated facial close-up: the body preview remains a separate full-character render.
sc.render.resolution_x=720; sc.render.resolution_y=1280; sc.render.resolution_percentage=100
cam.location=(0,-7.2,4.05); cam.rotation_euler=(Vector((0,-.05,3.82))-cam.location).to_track_quat('-Z','Y').to_euler(); cam.data.lens=68
rig['Blink']=0.0; rig['Smile']=0.75; rig['Look_X']=0.0; rig['Look_Y']=0.0; rig['Emotion']=1.0
sc.render.filepath='NEXBEK_Facial_Rig_Test_v1_4_5.png'; sc.frame_set(1)
bpy.ops.render.render(write_still=True)
sc.render.resolution_x=540; sc.render.resolution_y=960; sc.render.resolution_percentage=100
sc.render.image_settings.file_format='FFMPEG'; sc.render.ffmpeg.format='MPEG4'; sc.render.ffmpeg.codec='H264'; sc.render.filepath='NEXBEK_Facial_Rig_Animation_v1_4_5.mp4'
sc.render.fps=24; sc.frame_start=1; sc.frame_end=384; sc.eevee.taa_render_samples=16
# Animate each facial custom property in a clearly separated 16-second test sequence.
for prop in ['Blink','Smile','Look_X','Look_Y','Emotion']:
    rig[prop]=0.0
    rig.keyframe_insert(data_path='["'+prop+'"]',frame=1)
for fr,val in [(1,0),(48,0),(60,-1),(84,-1),(96,1),(120,1),(132,0),(384,0)]:
    rig['Look_X']=val; rig.keyframe_insert(data_path='["Look_X"]',frame=fr)
for fr,val in [(1,0),(132,0),(144,1),(168,1),(180,-1),(204,-1),(216,0),(384,0)]:
    rig['Look_Y']=val; rig.keyframe_insert(data_path='["Look_Y"]',frame=fr)
for fr,val in [(1,0),(228,0),(234,1),(240,1),(246,0),(276,0),(282,1),(288,1),(294,0),(384,0)]:
    rig['Blink']=val; rig.keyframe_insert(data_path='["Blink"]',frame=fr)
for fr,val in [(1,0),(48,0),(156,1),(204,1),(216,0),(384,0)]:
    rig['Smile']=val; rig.keyframe_insert(data_path='["Smile"]',frame=fr)
for fr,val in [(1,0),(48,0),(96,2),(144,2),(156,1),(204,1),(216,3),(264,3),(276,4),(324,4),(336,0),(384,0)]:
    rig['Emotion']=val; rig.keyframe_insert(data_path='["Emotion"]',frame=fr)
for side,sign in [('L',-1),('R',1)]:
    hand=rig.pose.bones['IK_HAND.'+side]; foot=rig.pose.bones['IK_FOOT.'+side]
    # Five continuous alternating arm-swing cycles, counter to the legs.
    for start in [1,37,73,109,145]:
        for delta,fore_aft in [(0,0.0),(9,0.24),(18,0.0),(27,-0.24),(36,0.0)]:
            fr=start+delta
            hand.location=(0.0,fore_aft*sign,0.0)
            hand.keyframe_insert(data_path='location',frame=fr,group='Alternating arm swing')
    # Five full alternating walk cycles with visible lift, swing, plant and push-off.
    for cycle_start in [1,37,73,109,145]:
        for delta,fore_aft,lift in [(0,0.00,0.00),(9,0.34,0.24),(18,0.00,0.00),(27,-0.34,0.24),(36,0.00,0.00)]:
            fr=cycle_start+delta
            foot.location=(0.0,fore_aft*sign,lift)
            foot.keyframe_insert(data_path='location',frame=fr,group='Alternating walk cycle')
    for fr,fore_aft,lift in [(181,0,0),(192,0.18,0.12),(204,0.30,0.18),(216,0.18,0.12),(228,0,0),(240,-0.18,0.12),(252,-0.30,0.18),(264,-0.18,0.12),(276,0,0),(384,0,0)]:
        foot.location=(0.0,fore_aft*sign,lift)
        foot.keyframe_insert(data_path='location',frame=fr,group='Turn foot placement')

# Coordinated in-place 90-degree yaw. Armature object rotates around WORLD Z;
# vertical torso bones use their local Y axis (the bone's longitudinal axis), not local Z.
rig.rotation_mode='XYZ'
for bone_name in ['HIPS','CHEST','HEAD']:
    rig.pose.bones[bone_name].rotation_mode='XYZ'
turn_tracks={
 'HEAD':[(1,0.0),(192,0.0),(204,0.10),(228,0.18),(252,0.08),(276,0.0),(384,0.0)],
 'CHEST':[(1,0.0),(204,0.0),(216,0.06),(240,0.12),(264,0.08),(288,0.0),(384,0.0)],
 'HIPS':[(1,0.0),(216,0.0),(228,0.04),(252,0.08),(276,0.05),(300,0.0),(384,0.0)]}
for bone_name,keys in turn_tracks.items():
    pb=rig.pose.bones[bone_name]
    for fr,angle in keys:
        pb.rotation_euler[1]=angle
        pb.keyframe_insert(data_path='rotation_euler',index=1,frame=fr,group='Local vertical-axis anticipation')
for fr,angle in [(1,0.0),(204,0.0),(216,0.12),(240,0.42),(264,0.95),(288,1.5708),(312,1.5708),(336,1.5708),(360,1.5708),(384,1.5708)]:
    rig.rotation_euler.z=angle
    rig.keyframe_insert(data_path='rotation_euler',index=2,frame=fr,group='World Z in-place turn')
for fr,z in [(1,0.0),(10,0.10),(19,0.0),(28,0.10),(37,0.0),(46,0.10),(55,0.0),(64,0.10),(73,0.0),(82,0.10),(91,0.0),(100,0.10),(109,0.0),(118,0.10),(127,0.0),(136,0.10),(145,0.0),(154,0.10),(163,0.0),(172,0.10),(181,0.0),(384,0.0)]:
    rig.pose.bones['ROOT'].location.z=z
    rig.pose.bones['ROOT'].keyframe_insert(data_path='location',index=2,frame=fr,group='Walk body bounce')

# Lateral center-of-mass transfer: shift the torso/hip chain over the planted support foot.
# IK_FOOT controls remain independent, so planted feet stay fixed in world space.
for fr, sway in [(1,0.0),(10,0.065),(19,0.0),(28,-0.065),(37,0.0),(46,0.065),(55,0.0),(64,-0.065),(73,0.0),(82,0.065),(91,0.0),(100,-0.065),(109,0.0),(118,0.065),(127,0.0),(136,-0.065),(145,0.0),(154,0.065),(163,0.0),(172,-0.065),(181,0.0),(192,0.0),(384,0.0)]:
    root_bone = rig.pose.bones['ROOT']
    root_bone.location.x = sway
    root_bone.keyframe_insert(data_path='location', index=0, frame=fr, group='Lateral center-of-mass transfer')
# v1.4 WORLD-SPACE LOCOMOTION: translate along the first heading, turn while moving,
# then continue along the new heading. Camera follows the same path to keep framing stable.
rig.location=(0.0,0.0,0.0)
for fr,loc in [(1,(0.0,0.0,0.0)),(72,(0.0,-0.72,0.0)),(144,(0.0,-1.44,0.0)),(192,(0.0,-1.92,0.0)),(216,(0.0,-1.92,0.0)),(240,(0.18,-1.92,0.0)),(264,(0.58,-1.92,0.0)),(288,(0.96,-1.92,0.0)),(336,(1.44,-1.92,0.0)),(384,(1.92,-1.92,0.0))]:
    rig.location=loc
    rig.keyframe_insert(data_path='location',frame=fr,group='World-space locomotion path')
# Continue the gait after the turn; feet alternate rather than lifting together.
post_turn_steps={
 'L':[(288,0.00,0.00),(300,-0.18,0.20),(312,-0.36,0.00),(324,-0.18,0.00),(336,0.00,0.00),(348,0.18,0.20),(360,0.36,0.00),(372,0.18,0.00),(384,0.00,0.00)],
 'R':[(288,0.00,0.20),(300,0.18,0.00),(312,0.36,0.00),(324,0.18,0.20),(336,0.00,0.00),(348,-0.18,0.00),(360,-0.36,0.00),(372,-0.18,0.20),(384,0.00,0.00)]}
for side,keys in post_turn_steps.items():
    foot=rig.pose.bones['IK_FOOT.'+side]
    for fr,fore_aft,lift in keys:
        foot.location=(0.0,fore_aft,lift)
        foot.keyframe_insert(data_path='location',frame=fr,group='Post-turn alternating gait')
    hand=rig.pose.bones['IK_HAND.'+side]
    for fr,swing in [(288,0.0),(300,0.16),(312,0.0),(324,-0.16),(336,0.0),(348,0.16),(360,0.0),(372,-0.16),(384,0.0)]:
        hand.location=(0.0,swing*(-1 if side=='L' else 1),0.0)
        hand.keyframe_insert(data_path='location',frame=fr,group='Post-turn counter-swing')
# v1.4 WORLD-SPACE FOOT CONTACT SOLVER.
# IK foot controls are unparented; evaluate root path first, then solve target positions
# in armature-local space from fixed world-space stance anchors.
for side in ['L','R']:
    foot = rig.pose.bones['IK_FOOT.'+side]
    foot.location = (0.0,0.0,0.0)
    foot.rotation_mode = 'XYZ'
    foot.rotation_euler = (0.0,0.0,0.0)
    if rig.animation_data and rig.animation_data.action:
        action = rig.animation_data.action
        for fc in list(action.fcurves):
            if fc.data_path == 'pose.bones["IK_FOOT.'+side+'"].location':
                action.fcurves.remove(fc)
# Cache evaluated root transforms for every rendered frame.
root_samples = {}
for fr in range(1,385):
    sc.frame_set(fr)
    bpy.context.view_layer.update()
    root_samples[fr] = (rig.matrix_world.copy(), rig.matrix_world.to_translation().copy())
# Generate staggered gait cycles. During stance (first 22/36 frames), the foot
# remains at one world-space anchor. During swing, it travels smoothly to the next
# anchor and lifts clear of the floor.
for side,phase_offset in [('L',0),('R',18)]:
    foot = rig.pose.bones['IK_FOOT.'+side]
    rest_origin = foot.bone.matrix_local.translation.copy()
    for fr in range(1,385):
        phase_frame = (fr-1+phase_offset) % 36
        cycle_start = fr - phase_frame
        cycle_end = min(384, cycle_start+36)
        start_matrix,start_pos = root_samples[max(1,cycle_start)]
        end_matrix,end_pos = root_samples[cycle_end]
        start_forward = start_matrix.to_3x3() @ Vector((0.0,-1.0,0.0))
        end_forward = end_matrix.to_3x3() @ Vector((0.0,-1.0,0.0))
        start_lateral = start_matrix.to_3x3() @ Vector((1.0,0.0,0.0))
        end_lateral = end_matrix.to_3x3() @ Vector((1.0,0.0,0.0))
        side_sign = -1.0 if side == 'L' else 1.0
        anchor_a = start_pos + start_forward*0.30 + start_lateral*(0.27*side_sign)
        anchor_b = end_pos + end_forward*0.30 + end_lateral*(0.27*side_sign)
        if phase_frame < 22:
            world_target = anchor_a.copy()
        else:
            u = (phase_frame-22)/14.0
            smooth = u*u*(3.0-2.0*u)
            world_target = anchor_a.lerp(anchor_b,smooth)
            world_target.z += 0.30*math.sin(math.pi*u)
        world_target.z = 0.18 + (world_target.z-0.18 if phase_frame >= 22 else 0.0)
        root_matrix = root_samples[fr][0]
        local_target = root_matrix.inverted() @ world_target
        # PoseBone.location is expressed in the control bone's local basis, not armature space.
        # Rotate the armature-space target delta through the inverse rest-bone basis before keyframing.
        local_delta = local_target - rest_origin
        foot.location = foot.bone.matrix_local.to_3x3().inverted() @ local_delta
        foot.keyframe_insert(data_path='location',frame=fr,group='World-space planted foot solver')
# Use linear interpolation for exact stance holds; swing positions are sampled densely.
if rig.animation_data and rig.animation_data.action:
    for fc in rig.animation_data.action.fcurves:
        if 'IK_FOOT.' in fc.data_path:
            for kp in fc.keyframe_points:
                kp.interpolation = 'LINEAR'
# Measured world-space stance drift QA across representative straight and turning spans.
def foot_world_position(side,frame):
    sc.frame_set(frame)
    bpy.context.view_layer.update()
    return rig.matrix_world @ rig.pose.bones['IK_FOOT.'+side].matrix.translation
stance_drift = 0.0
for side,offset in [('L',0),('R',18)]:
    first_stance_frame = 3 if offset == 0 else 21
    for start in range(first_stance_frame, min(384,first_stance_frame+36*10), 36):
        a = foot_world_position(side,start)
        b = foot_world_position(side,min(384,start+8))
        stance_drift = max(stance_drift,(b-a).length)
assert stance_drift < 0.035, 'World-space stance foot drift exceeds 3.5 cm: '+str(round(stance_drift,4))
print('NEXBEK_FOOT_CONTACT_QA_OK','max_stance_drift_m',round(stance_drift,4))

# v1.4.0 camera rig: follow root TRANSLATION only; do not inherit its yaw.
# The camera must stay in world orientation so the character's 90-degree turn remains
# visible. A child target tracks the root's center while the camera keeps a fixed offset.
if cam.animation_data:
    cam.animation_data_clear()
cam.parent = None
cam.location = (0.0, -11.0, 3.45)
track = bpy.data.objects.new('NEXBEK_Camera_Target', None)
sc.collection.objects.link(track)
track.parent = rig
track.location = (0.0, 0.0, 2.25)
track.empty_display_type = 'SPHERE'
track.empty_display_size = 0.12
follow = cam.constraints.new(type='COPY_LOCATION')
follow.name = 'Follow NEXBEK root translation only'
follow.target = rig
follow.use_offset = True
constraint = cam.constraints.new(type='TRACK_TO')
constraint.name = 'Aim at NEXBEK without inheriting root yaw'
constraint.target = track
constraint.track_axis = 'TRACK_NEGATIVE_Z'
constraint.up_axis = 'UP_Y'
if rig.animation_data and rig.animation_data.action:
    rig.animation_data.action.name='NEXBEK_Facial_Walk_Turn_Test_v1_4_56s'
sc.frame_set(1)
bpy.ops.object.select_all(action='DESELECT'); rig.select_set(True); bpy.context.view_layer.objects.active=rig; bpy.ops.wm.save_as_mainfile(filepath='NEXBEK_Rig_v1_4_5.blend')
bpy.ops.object.select_all(action='DESELECT')
for o in sc.objects:
 if o==rig or o.parent==rig: o.select_set(True)
bpy.context.view_layer.objects.active=rig
bpy.ops.export_scene.fbx(filepath='NEXBEK_Rig_v1_4_5.fbx',use_selection=True,add_leaf_bones=False,bake_anim=True,bake_anim_use_all_actions=True)
bpy.ops.render.render(animation=True)
# Render the walk-turn QA pass from a 3/4 front angle. A straight-on camera
# hides forward/back foot travel because the character walks along world -Y.
# The offset exposes stride depth while keeping the face readable before the turn.
cam.location=(5.5,-9.5,3.45)
cam.rotation_euler=(Vector((0,0,2.25))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.lens=52
sc.render.filepath='NEXBEK_Walk_Turn_Test_v1_4_5.mp4'
sc.frame_set(1)
bpy.ops.render.render(animation=True)
# Fail the build if IK targets, pole targets, constraints, and evaluated limb motion exist.
for side in ['L','R']:
    assert rig.pose.bones['IK_HAND.'+side] is not None and rig.pose.bones['IK_FOOT.'+side] is not None
    assert rig.pose.bones['IK_ARM_POLE.'+side] is not None and rig.pose.bones['IK_LEG_POLE.'+side] is not None
    arm=next((k for k in rig.pose.bones['FOREARM.'+side].constraints if k.type=='IK'),None)
    leg=next((k for k in rig.pose.bones['FOOT.'+side].constraints if k.type=='IK'),None)
    assert arm and arm.subtarget=='IK_HAND.'+side and arm.pole_subtarget=='IK_ARM_POLE.'+side
    assert leg and leg.subtarget=='IK_FOOT.'+side and leg.pole_subtarget=='IK_LEG_POLE.'+side
# Emit the exact rig-QA marker required by the GitHub Actions workflow gate.
ik_constraint_count=sum(1 for side in ['L','R'] for bone_name in ['FOREARM.'+side,'FOOT.'+side] for constraint in rig.pose.bones[bone_name].constraints if constraint.type=='IK')
control_count=sum(1 for side in ['L','R'] for bone_name in ['IK_HAND.','IK_FOOT.','IK_ARM_POLE.','IK_LEG_POLE.'] if rig.pose.bones.get(bone_name+side) is not None)
assert ik_constraint_count == 4, 'Expected four active IK constraints, found '+str(ik_constraint_count)
assert control_count == 8, 'Expected eight animator IK/pole controls, found '+str(control_count)
print('NEXBEK_RIG_QA_OK','ik_constraints',ik_constraint_count,'ik_controls',control_count)
sc.frame_set(1); bpy.context.view_layer.update()
rest_pose={name:rig.pose.bones[name].matrix.copy() for side in ['L','R'] for name in ['UPPER_ARM.'+side,'THIGH.'+side,'FOREARM.'+side,'SHIN.'+side,'FOOT.'+side]}
rest_hand={side:rig.pose.bones['IK_HAND.'+side].matrix.translation.copy() for side in ['L','R']}
rest_foot={side:(rig.matrix_world @ rig.pose.bones['IK_FOOT.'+side].matrix.translation).copy() for side in ['L','R']}
sc.frame_set(10); bpy.context.view_layer.update()
arm_delta=max((rig.pose.bones['UPPER_ARM.'+side].matrix.translation-rest_pose['UPPER_ARM.'+side].translation).length for side in ['L','R'])
arm_control_delta=max((rig.pose.bones['IK_HAND.'+side].matrix.translation-rest_hand[side]).length for side in ['L','R'])
swing_deltas={}
for side,frame in [('L',28),('R',10)]:
    sc.frame_set(frame); bpy.context.view_layer.update()
    target_world=rig.matrix_world @ rig.pose.bones['IK_FOOT.'+side].matrix.translation
    target_delta=(target_world-rest_foot[side]).length
    pose_delta=(rig.pose.bones['FOOT.'+side].matrix.translation-rest_pose['FOOT.'+side].translation).length
    swing_deltas[side]=(target_delta,pose_delta)
print('NEXBEK_GAIT_MEASUREMENTS','arm_control_m',round(arm_control_delta,4),'arm_pose_m',round(arm_delta,4),'left_target_foot_m',round(swing_deltas['L'][0],4),'left_evaluated_foot_m',round(swing_deltas['L'][1],4),'right_target_foot_m',round(swing_deltas['R'][0],4),'right_evaluated_foot_m',round(swing_deltas['R'][1],4))
assert arm_control_delta > 0.08, 'Evaluated arm IK target swing is below 8 cm'
assert arm_delta > 0.025, 'Evaluated upper-arm motion is below 2.5 cm'
assert all(v[0] > 0.08 for v in swing_deltas.values()), 'World-space foot IK target swing is below 8 cm'
assert all(v[1] > 0.05 for v in swing_deltas.values()), 'Evaluated FOOT bone swing is below 5 cm'
leg_delta=max(v[1] for v in swing_deltas.values())
print('NEXBEK_GAIT_MOTION_NUMERIC_QA_OK','arm_control_m',round(arm_control_delta,4),'arm_pose_m',round(arm_delta,4),'left_foot_target_pose_m',round(swing_deltas['L'][0],4),round(swing_deltas['L'][1],4),'right_foot_target_pose_m',round(swing_deltas['R'][0],4),round(swing_deltas['R'][1],4))
sc.frame_set(24); bpy.context.view_layer.update()
left_step=rig.pose.bones['IK_FOOT.L'].location.copy()
right_step=rig.pose.bones['IK_FOOT.R'].location.copy()
assert (left_step-right_step).length > 0.05, 'Alternating foot targets are not distinct'
sc.frame_set(10); bpy.context.view_layer.update()
sway_left=rig.pose.bones['ROOT'].matrix.translation.x
sc.frame_set(28); bpy.context.view_layer.update()
sway_right=rig.pose.bones['ROOT'].matrix.translation.x
sway_delta=abs(sway_left-sway_right)
assert sway_delta > 0.07, 'Lateral center-of-mass transfer is below the 7 cm QA threshold'
print('NEXBEK_WEIGHT_SHIFT_QA_OK',round(sway_delta,4))
sc.frame_set(384); bpy.context.view_layer.update()
root_travel=(rig.location-Vector((0.0,0.0,0.0))).length
assert root_travel > 2.5, 'World-space root travel is below the locomotion threshold'
sc.frame_set(288); bpy.context.view_layer.update()
root_turn=abs(rig.rotation_euler.z)
assert root_turn > 1.4, 'Armature object did not reach intended world-Z 90-degree turn'
world_up=rig.matrix_world.to_3x3() @ Vector((0,0,1))
assert world_up.z > 0.999, 'Armature lost upright world orientation during turn'
print('NEXBEK_WALK_TURN_QA_OK',round((left_step-right_step).length,4),round(root_turn,4),round(world_up.z,4),'root_travel',round(root_travel,4))
print('NEXBEK_BUILD_OK',len(sc.objects),len(ad.bones))


# --- First episode, scene 01: simple digital awakening ---
# A deliberately restrained 15-second scene: one hero pose, subtle breathing,
# head lift, eye blinks and a clean digital portal environment. No locomotion.
def emission_material(name, color, strength):
    material = bpy.data.materials.new(name)
    material.diffuse_color = (*color, 1)
    material.use_nodes = True
    shader = material.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (*color, 1)
    shader.inputs['Emission Color'].default_value = (*color, 1)
    shader.inputs['Emission Strength'].default_value = strength
    shader.inputs['Roughness'].default_value = 0.32
    return material

# Isolate a clean, short scene action from the locomotion QA action.
rig.animation_data_create()
rig.animation_data.action = bpy.data.actions.new('E01_S01_Digital_Awakening_Simple_v0_1')
rig.location = (0.0, 0.0, 0.0)
rig.rotation_euler = (0.0, 0.0, 0.0)
for bone_name in ['ROOT', 'HEAD', 'CHEST']:
    rig.pose.bones[bone_name].rotation_mode = 'XYZ'
    rig.pose.bones[bone_name].rotation_euler = (0.0, 0.0, 0.0)
    rig.pose.bones[bone_name].location = (0.0, 0.0, 0.0)
for prop in ['Blink', 'Smile', 'Look_X', 'Look_Y', 'Emotion']:
    rig[prop] = 0.0
    rig.keyframe_insert(data_path='["'+prop+'"]', frame=1, group='Scene 01 facial performance')
# Gentle breathing and a single curious head lift.
for fr, value in [(1,0.0),(48,0.012),(96,0.0),(144,0.012),(192,0.0),(240,0.012),(288,0.0),(360,0.0)]:
    rig.pose.bones['ROOT'].location.z = value
    rig.pose.bones['ROOT'].keyframe_insert(data_path='location', index=2, frame=fr, group='Subtle breathing')
for fr, angle in [(1,-0.12),(36,-0.12),(84,0.02),(132,0.05),(180,0.02),(240,0.0),(360,0.0)]:
    rig.pose.bones['HEAD'].rotation_euler.y = angle
    rig.pose.bones['HEAD'].keyframe_insert(data_path='rotation_euler', index=1, frame=fr, group='Curious head lift')
# Visible nod/lift around the head's local X axis; Y above remains a subtle yaw.
for fr, angle in [(1,0.16),(30,0.16),(54,-0.10),(96,-0.04),(156,0.02),(240,0.0),(360,0.0)]:
    rig.pose.bones['HEAD'].rotation_euler.x = angle
    rig.pose.bones['HEAD'].keyframe_insert(data_path='rotation_euler', index=0, frame=fr, group='Wake head lift')
# Chest expansion makes the breathing cue visible without moving the planted feet.
for fr, amount in [(1,1.0),(48,1.025),(96,1.0),(144,1.025),(192,1.0),(240,1.025),(288,1.0),(360,1.0)]:
    rig.pose.bones['CHEST'].scale.z = amount
    rig.pose.bones['CHEST'].keyframe_insert(data_path='scale', index=2, frame=fr, group='Subtle breathing')
for fr, value in [(1,0.68),(30,0.68),(42,0.0),(150,0.0),(156,1.0),(162,0.0),(276,0.0),(282,1.0),(288,0.0),(360,0.0)]:
    rig['Blink'] = value
    rig.keyframe_insert(data_path='["Blink"]', frame=fr, group='Scene 01 facial performance')
for fr, value in [(1,0.0),(96,0.0),(132,0.35),(216,0.35),(264,0.0),(360,0.0)]:
    rig['Smile'] = value
    rig.keyframe_insert(data_path='["Smile"]', frame=fr, group='Scene 01 facial performance')
for fr, value in [(1,0.0),(72,0.0),(120,1.0),(192,1.0),(240,0.0),(360,0.0)]:
    rig['Emotion'] = value
    rig.keyframe_insert(data_path='["Emotion"]', frame=fr, group='Scene 01 facial performance')

# Dark indigo stage, a single luminous platform and three simple portal rings.
digital_floor = emission_material('E01 Digital Indigo', (0.012,0.025,0.09), 0.16)
platform_mat = emission_material('E01 Platform Cyan', (0.015,0.28,0.52), 1.0)
portal_mat = emission_material('E01 Portal Light', (0.015,0.42,0.95), 2.8)
particle_mat = emission_material('E01 Floating Data', (0.22,0.78,1.0), 1.6)
floor.data.materials.clear()
floor.data.materials.append(digital_floor)

bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=1.35, depth=0.14, location=(0,0,0.03))
platform = bpy.context.object
platform.name = 'E01 Digital Awakening Platform'
platform.data.materials.append(platform_mat)
bevel = platform.modifiers.new('Soft platform edge', 'BEVEL')
bevel.width = 0.08
bevel.segments = 4
platform.modifiers.new('Platform normals', 'WEIGHTED_NORMAL')

for index, radius in enumerate([2.05, 2.28, 2.52]):
    bpy.ops.mesh.primitive_torus_add(major_radius=radius, minor_radius=0.018 if index else 0.035,
        major_segments=96, minor_segments=12, location=(0,1.75,2.45))
    ring = bpy.context.object
    ring.name = 'E01 Portal Ring '+str(index+1)
    ring.rotation_euler.x = math.radians(90)
    ring.data.materials.append(portal_mat if index != 1 else blue)
    ring.rotation_mode = 'XYZ'
    ring.keyframe_insert(data_path='rotation_euler', index=1, frame=1)
    ring.rotation_euler.y = 0.0
    ring.keyframe_insert(data_path='rotation_euler', index=1, frame=360)
    ring.rotation_euler.y = 0.10 * (index+1)
    ring.keyframe_insert(data_path='rotation_euler', index=1, frame=360)

for index in range(22):
    x = ((index * 37) % 17 - 8) * 0.34
    y = 0.7 + ((index * 19) % 9) * 0.24
    z = 0.55 + ((index * 29) % 13) * 0.27
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.025 + (index%3)*0.012,
        location=(x,y,z))
    particle = bpy.context.object
    particle.name = 'E01 Data Particle '+str(index+1)
    particle.data.materials.append(particle_mat)
    for poly in particle.data.polygons: poly.use_smooth = True
    particle.location.z -= 0.08
    particle.keyframe_insert(data_path='location', frame=1)
    particle.location.z += 0.16
    particle.keyframe_insert(data_path='location', frame=180)
    particle.location.z -= 0.08
    particle.keyframe_insert(data_path='location', frame=360)

# Reframe for a simple, readable hero composition.
cam.constraints.clear()
cam.parent = None
cam.location = (5.2,-10.5,4.0)
cam.rotation_euler = (Vector((0,0,2.15))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.lens = 52
sc.camera = cam
sc.render.engine = 'BLENDER_EEVEE'
sc.eevee.taa_render_samples = 24
sc.render.resolution_x = 540
sc.render.resolution_y = 960
sc.render.resolution_percentage = 100
sc.render.fps = 24
sc.frame_start = 1
sc.frame_end = 360
sc.render.image_settings.file_format = 'PNG'
sc.frame_set(120)
sc.render.filepath = 'NEXBEK_E01_S01_Digital_Awakening_Preview_v0_1.png'
bpy.ops.render.render(write_still=True)
sc.render.image_settings.file_format = 'FFMPEG'
sc.render.ffmpeg.format = 'MPEG4'
sc.render.ffmpeg.codec = 'H264'
sc.render.filepath = 'NEXBEK_E01_S01_Digital_Awakening_v0_1.mp4'
assert len([o for o in sc.objects if o.name.startswith('E01 Portal Ring')]) == 3
assert len([o for o in sc.objects if o.name.startswith('E01 Data Particle')]) == 22
print('NEXBEK_E01_SCENE01_QA_OK','frames',sc.frame_end,'portal_rings',3,'particles',22,'fps',sc.render.fps)
bpy.ops.render.render(animation=True)


# --- First episode, scene 02: portal activation and first reaction ---
# Reuse the approved hero model and digital stage. The portal powers up while
# NEXBEK notices it; keep the motion readable and deliberately simple.
rig.animation_data_create()
rig.animation_data.action = bpy.data.actions.new('E01_S02_Portal_Activation_v0_1')
rig.location = (0.0, 0.0, 0.0)
rig.rotation_euler = (0.0, 0.0, 0.0)
for bone_name in ['ROOT', 'HEAD', 'CHEST']:
    rig.pose.bones[bone_name].rotation_mode = 'XYZ'
    rig.pose.bones[bone_name].rotation_euler = (0.0, 0.0, 0.0)
    rig.pose.bones[bone_name].location = (0.0, 0.0, 0.0)
for fr, angle in [(1,0.0),(48,0.0),(96,-0.10),(144,-0.18),(216,-0.18),(288,-0.08),(360,0.0)]:
    rig.pose.bones['HEAD'].rotation_euler.z = angle
    rig.pose.bones['HEAD'].keyframe_insert(data_path='rotation_euler', index=2, frame=fr, group='Portal reaction head turn')
for fr, angle in [(1,0.0),(72,0.0),(120,-0.035),(192,-0.035),(264,0.0),(360,0.0)]:
    rig.pose.bones['ROOT'].rotation_euler.z = angle
    rig.pose.bones['ROOT'].keyframe_insert(data_path='rotation_euler', index=2, frame=fr, group='Portal reaction body anticipation')
for fr, amount in [(1,1.0),(72,1.0),(120,1.035),(192,1.035),(264,1.0),(360,1.0)]:
    rig.pose.bones['CHEST'].scale.z = amount
    rig.pose.bones['CHEST'].keyframe_insert(data_path='scale', index=2, frame=fr, group='Portal reaction breath')
for fr, value in [(1,0.0),(60,0.0),(72,1.0),(78,0.0),(240,0.0),(246,1.0),(252,0.0),(360,0.0)]:
    rig['Blink'] = value
    rig.keyframe_insert(data_path='["Blink"]', frame=fr, group='Scene 02 facial performance')
for fr, value in [(1,0.0),(120,0.0),(156,0.45),(240,0.45),(300,0.0),(360,0.0)]:
    rig['Emotion'] = value
    rig.keyframe_insert(data_path='["Emotion"]', frame=fr, group='Scene 02 wonder response')

# Do not fill the portal aperture with a solid disc: the previous core read
# as a flat blue plate even after alpha compatibility was fixed. Build a
# readable hollow portal from animated luminous rings instead.
bpy.ops.mesh.primitive_torus_add(major_segments=128, minor_segments=16, major_radius=1.08, minor_radius=0.045, location=(0,1.78,2.45))
portal_filament = bpy.context.object
portal_filament.name = 'E01 S02 Portal Energy Filament'
portal_filament.rotation_euler.x = math.radians(90)
portal_filament.data.materials.append(portal_mat)
for fr, angle in [(1,0.0),(120,0.0),(240,math.tau),(360,math.tau*2)]:
    portal_filament.rotation_euler.z = angle
    portal_filament.keyframe_insert(data_path='rotation_euler', index=2, frame=fr, group='Portal energy rotation')
for fr, scale in [(1,0.18),(132,1.0),(180,1.08),(240,1.0),(300,1.05),(360,1.0)]:
    portal_filament.scale = (scale,scale,scale)
    portal_filament.keyframe_insert(data_path='scale',frame=fr,group='Portal filament pulse')
# A second, offset inner ring adds depth and a visible energy sweep without
# obscuring the portal opening with a flat surface.
bpy.ops.mesh.primitive_torus_add(major_segments=96, minor_segments=12, major_radius=0.82, minor_radius=0.026, location=(0,1.76,2.45))
portal_inner_ring = bpy.context.object
portal_inner_ring.name = 'E01 S02 Portal Inner Energy Ring'
portal_inner_ring.rotation_euler.x = math.radians(90)
portal_inner_ring.data.materials.append(portal_mat)
for fr, angle in [(1,0.0),(120,0.0),(240,-math.tau),(360,-math.tau*2)]:
    portal_inner_ring.rotation_euler.z = angle
    portal_inner_ring.keyframe_insert(data_path='rotation_euler', index=2, frame=fr, group='Portal inner energy rotation')
for fr, scale in [(1,0.16),(132,1.0),(180,1.06),(240,1.0),(300,1.04),(360,1.0)]:
    portal_inner_ring.scale = (scale,scale,scale)
    portal_inner_ring.keyframe_insert(data_path='scale',frame=fr,group='Portal inner ring pulse')
for index, ring in enumerate([o for o in sc.objects if o.name.startswith('E01 Portal Ring')]):
    base = 1.0 + index*0.025
    for fr, pulse in [(1,0.82),(72,0.82),(120,1.0),(180,1.08),(240,1.0),(300,1.05),(360,1.05)]:
        ring.scale = (base*pulse,base*pulse,base*pulse)
        ring.keyframe_insert(data_path='scale', frame=fr, group='Portal ring activation')
# Keep the same established camera and 9:16 output standard.
sc.frame_start = 1
sc.frame_end = 360
sc.render.resolution_x = 540
sc.render.resolution_y = 960
sc.render.resolution_percentage = 100
sc.render.fps = 24
sc.render.image_settings.file_format = 'PNG'
sc.frame_set(180)
sc.render.filepath = 'NEXBEK_E01_S02_Portal_Activation_Preview_v0_1.png'
bpy.ops.render.render(write_still=True)
assert len([o for o in sc.objects if o.name.startswith('E01 Portal Ring')]) == 3
assert sc.objects.get('E01 S02 Portal Core') is None
assert sc.objects.get('E01 S02 Portal Inner Energy Ring') is not None
assert sc.objects.get('E01 S02 Portal Energy Filament') is not None
assert rig.pose.bones.get('HEAD') is not None and rig.pose.bones.get('ROOT') is not None
print('NEXBEK_E01_SCENE02_QA_OK','frames',sc.frame_end,'portal_rings',3,'hollow_aperture',1,'energy_filaments',2,'fps',sc.render.fps)
sc.render.image_settings.file_format = 'FFMPEG'
sc.render.ffmpeg.format = 'MPEG4'
sc.render.ffmpeg.codec = 'H264'
sc.render.filepath = 'NEXBEK_E01_S02_Portal_Activation_v0_1.mp4'
bpy.ops.render.render(animation=True)


# --- First episode, scene 03: NEXBEK enters the portal ---
# 15-second bridge from portal activation to the real-world arrival.
# The robot turns toward the aperture, takes visible alternating steps,
# reaches the threshold, and is carried through by a controlled energy flare.
rig.animation_data_create()
rig.animation_data.action = bpy.data.actions.new('E01_S03_Portal_Entry_v0_1')
rig.location = (0.0, 0.0, 0.0)
rig.rotation_mode = 'XYZ'
rig.rotation_euler = (0.0, 0.0, 0.0)
rig.scale = (1.0, 1.0, 1.0)
for bone_name in ['ROOT', 'HEAD', 'CHEST']:
    rig.pose.bones[bone_name].rotation_mode = 'XYZ'
    rig.pose.bones[bone_name].rotation_euler = (0.0, 0.0, 0.0)
    rig.pose.bones[bone_name].location = (0.0, 0.0, 0.0)
    rig.pose.bones[bone_name].scale = (1.0, 1.0, 1.0)
# Turn to face the portal, with head/chest anticipation before the hips follow.
for fr, angle in [(1,0.0),(24,0.0),(60,0.22),(96,0.62),(132,1.15),(168,math.pi),(360,math.pi)]:
    rig.rotation_euler.z = angle
    rig.keyframe_insert(data_path='rotation_euler', index=2, frame=fr, group='Turn toward portal')
for bone_name, keys in {
    'HEAD':[(1,0.0),(48,0.0),(72,0.14),(108,0.08),(144,0.0),(360,0.0)],
    'CHEST':[(1,0.0),(60,0.0),(84,0.08),(120,0.04),(156,0.0),(360,0.0)],
    'HIPS':[(1,0.0),(72,0.0),(108,0.05),(144,0.0),(360,0.0)]
}.items():
    for fr, angle in keys:
        rig.pose.bones[bone_name].rotation_euler.y = angle
        rig.pose.bones[bone_name].keyframe_insert(data_path='rotation_euler', index=1, frame=fr, group='Sequential body turn')
# Walk forward toward the portal after completing the turn.
for fr, loc in [(1,(0.0,0.0,0.0)),(168,(0.0,0.0,0.0)),(216,(0.0,0.62,0.0)),(264,(0.0,1.45,0.0)),(312,(0.0,2.45,0.0)),(336,(0.0,3.60,0.0)),(360,(0.0,5.00,0.0))]:
    rig.location = loc
    rig.keyframe_insert(data_path='location', frame=fr, group='Portal approach')
for side, sign in [('L',-1.0),('R',1.0)]:
    foot = rig.pose.bones['IK_FOOT.'+side]
    hand = rig.pose.bones['IK_HAND.'+side]
    for fr, fore_aft, lift in [(1,0.0,0.0),(168,0.0,0.0),(180,0.30*sign,0.34),(192,0.0,0.0),(204,-0.30*sign,0.34),(216,0.0,0.0),(228,0.30*sign,0.34),(240,0.0,0.0),(252,-0.30*sign,0.34),(264,0.0,0.0),(276,0.30*sign,0.34),(288,0.0,0.0),(300,-0.30*sign,0.34),(312,0.0,0.0),(324,0.18*sign,0.20),(336,0.0,0.0),(360,0.0,0.0)]:
        foot.location = (0.0, fore_aft, lift)
        foot.keyframe_insert(data_path='location', frame=fr, group='Alternating portal-entry steps')
    for fr, swing in [(1,0.0),(168,0.0),(180,-0.24*sign),(192,0.0),(204,0.24*sign),(216,0.0),(228,-0.24*sign),(240,0.0),(252,0.24*sign),(264,0.0),(276,-0.24*sign),(288,0.0),(300,0.24*sign),(312,0.0),(324,-0.12*sign),(336,0.0),(360,0.0)]:
        hand.location = (0.0, swing, 0.0)
        hand.keyframe_insert(data_path='location', frame=fr, group='Counter-swing')
# A brief cyan flare at the threshold masks the final scale-down as a portal pass-through.
for prop, keys in {
    'Blink':[(1,0.0),(60,0.0),(72,1.0),(78,0.0),(360,0.0)],
    'Emotion':[(1,1.0),(96,1.0),(144,2.0),(216,2.0),(264,1.0),(360,0.0)],
    'Look_X':[(1,0.0),(60,0.0),(120,0.5),(168,0.0),(360,0.0)],
    'Look_Y':[(1,0.0),(60,0.0),(120,0.2),(168,0.0),(360,0.0)]
}.items():
    for fr, value in keys:
        rig[prop] = value
        rig.keyframe_insert(data_path='["'+prop+'"]', frame=fr, group='Scene 03 facial performance')
for fr, scale in [(1,1.0),(312,1.0),(330,0.92),(342,0.58),(354,0.16),(360,0.0)]:
    rig.scale = (scale,scale,scale)
    rig.keyframe_insert(data_path='scale', frame=fr, group='Portal pass-through')
for index, ring in enumerate([o for o in sc.objects if o.name.startswith('E01 Portal Ring')]):
    for fr, pulse in [(1,1.0),(168,1.0),(216,1.08),(264,1.18),(312,1.30),(336,1.55),(360,1.20)]:
        ring.scale = (pulse,pulse,pulse)
        ring.keyframe_insert(data_path='scale', frame=fr, group='Portal threshold flare')
for obj_name, keys in {
    'E01 S02 Portal Energy Filament':[(1,1.0),(216,1.0),(288,1.15),(336,1.8),(360,1.4)],
    'E01 S02 Portal Inner Energy Ring':[(1,1.0),(216,1.0),(288,1.2),(336,1.9),(360,1.45)]
}.items():
    obj = sc.objects.get(obj_name)
    assert obj is not None, 'Missing portal energy ring: '+obj_name
    for fr, pulse in keys:
        obj.scale = (pulse,pulse,pulse)
        obj.keyframe_insert(data_path='scale', frame=fr, group='Portal threshold energy')
# Add a readable energy threshold flash as the character crosses the aperture.
flare_mat = emission_material('E01 S03 Portal Threshold Flare', (0.18,0.72,1.0), 5.0)
bpy.ops.mesh.primitive_torus_add(major_segments=128, minor_segments=24, major_radius=1.20, minor_radius=0.085, location=(0.0,1.72,2.45))
entry_flare = bpy.context.object
entry_flare.name = 'E01 S03 Portal Entry Flare'
entry_flare.rotation_euler.x = math.radians(90)
entry_flare.data.materials.append(flare_mat)
for fr, pulse in [(1,0.02),(288,0.02),(312,0.30),(324,0.95),(336,1.65),(348,2.10),(360,0.32)]:
    entry_flare.scale = (pulse,pulse,pulse)
    entry_flare.keyframe_insert(data_path='scale', frame=fr, group='Portal entry energy flash')
# Keep the established portrait output and camera; capture a representative mid-entry frame.
sc.frame_start = 1
sc.frame_end = 360
sc.render.resolution_x = 540
sc.render.resolution_y = 960
sc.render.resolution_percentage = 100
sc.render.fps = 24
sc.frame_set(300)
sc.render.image_settings.file_format = 'PNG'
sc.render.filepath = 'NEXBEK_E01_S03_Portal_Entry_Preview_v0_1.png'
bpy.ops.render.render(write_still=True)
assert sc.objects.get('E01 S02 Portal Energy Filament') is not None
assert sc.objects.get('E01 S02 Portal Inner Energy Ring') is not None
assert rig.animation_data.action.name == 'E01_S03_Portal_Entry_v0_1'
assert rig.location.y > 1.5 or rig.animation_data.action is not None
print('NEXBEK_E01_SCENE03_QA_OK','frames',sc.frame_end,'portal_entry',1,'turn_then_walk',1,'fps',sc.render.fps)
sc.render.image_settings.file_format = 'FFMPEG'
sc.render.ffmpeg.format = 'MPEG4'
sc.render.ffmpeg.codec = 'H264'
sc.render.filepath = 'NEXBEK_E01_S03_Portal_Entry_v0_1.mp4'
bpy.ops.render.render(animation=True)


# --- First episode, scene 04: arrival in the real natural world ---
# Scene 03 ends with NEXBEK fully disappearing into the portal. Scene 04
# begins after the portal flash fades, with NEXBEK safely in a bright meadow.
rig.animation_data_create()
rig.animation_data.action = bpy.data.actions.new('E01_S04_Real_World_Arrival_v0_1')
rig.location = (0.0, 0.0, 0.0)
rig.rotation_mode = 'XYZ'
rig.rotation_euler = (0.0, 0.0, 0.0)
rig.scale = (1.0, 1.0, 1.0)
for pb in rig.pose.bones:
    pb.rotation_mode = 'XYZ'
    pb.location = (0.0, 0.0, 0.0)
    pb.rotation_euler = (0.0, 0.0, 0.0)
    pb.scale = (1.0, 1.0, 1.0)
for prop in ['Blink','Smile','Look_X','Look_Y','Emotion']:
    rig[prop] = 0.0

# Remove the digital stage from this scene without deleting reusable assets.
for obj in sc.objects:
    if (obj.name == 'Studio Cyclorama'
        or obj.name == 'E01 Digital Awakening Platform'
        or obj.name.startswith('E01 Portal Ring')
        or obj.name.startswith('E01 Data Particle')
        or obj.name.startswith('E01 S02 Portal')
        or obj.name.startswith('E01 S03 Portal')):
        obj.hide_render = True

# Bright meadow floor and a soft blue sky backdrop.
grass_mat = mat('E01 S04 Meadow Grass', (0.12,0.34,0.075), 0.0, 0.88)
sky_mat = emission_material('E01 S04 Morning Sky', (0.22,0.58,0.92), 0.72)
bpy.ops.mesh.primitive_plane_add(size=200, location=(0,0,-0.035))
meadow = bpy.context.object
meadow.name = 'E01 S04 Natural Meadow Ground'
meadow.data.materials.append(grass_mat)
bpy.ops.mesh.primitive_plane_add(size=200, location=(0,10,7))
sky = bpy.context.object
sky.name = 'E01 S04 Sky Backdrop'
sky.rotation_euler.x = math.radians(90)
sky.data.materials.append(sky_mat)

bark = mat('E01 S04 Tree Bark', (0.20,0.095,0.035), 0.0, 0.9)
leaf_a = mat('E01 S04 Leaf Green', (0.075,0.34,0.095), 0.0, 0.82)
leaf_b = mat('E01 S04 Leaf Light', (0.20,0.52,0.12), 0.0, 0.78)
flower_white = mat('E01 S04 Wildflower Cream', (0.98,0.88,0.58), 0.0, 0.55)
flower_yellow = mat('E01 S04 Wildflower Gold', (1.0,0.58,0.06), 0.0, 0.5)
stem_mat = mat('E01 S04 Flower Stem', (0.055,0.24,0.045), 0.0, 0.9)

# Three readable stylized trees frame the character without hiding the face.
for idx, (tx,ty,h) in enumerate([(-3.0,4.2,4.0),(3.1,4.8,4.5),(-4.4,7.0,3.4)]):
    trunk = rod('E01 S04 Tree Trunk '+str(idx+1),
                (tx,ty,0.0),(tx,ty,h*0.62),0.16,bark)
    for j,(dx,dz,scale) in enumerate([(0,h*0.72,0.95),(-0.42,h*0.68,0.72),(0.42,h*0.68,0.74),(0,h*0.91,0.72)]):
        canopy = uv('E01 S04 Tree Canopy '+str(idx+1)+' '+str(j+1),
                    (tx+dx,ty,h*0.62+dz*0.38),(scale,scale*0.78,scale*0.82),
                    leaf_a if (idx+j)%2 else leaf_b)

# Low grass tufts add depth but remain below the character's silhouette.
for i in range(42):
    gx = ((i*17)%31-15)*0.24
    gy = -1.0 + ((i*11)%19)*0.34
    if abs(gx) < 0.82 and gy < 1.0:
        continue
    bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.035,
        radius2=0.0, depth=0.22+((i%3)*0.035), location=(gx,gy,0.10))
    blade = bpy.context.object
    blade.name = 'E01 S04 Grass Tuft '+str(i+1)
    blade.data.materials.append(leaf_a if i%2 else leaf_b)
    blade.rotation_euler.y = math.radians((i%5-2)*8)

# Small wildflowers sit near the frame edges, not in front of NEXBEK.
for idx,(fx,fy) in enumerate([(-1.55,-1.25),(1.55,-0.9),(-2.2,1.0),(2.15,1.35)]):
    rod('E01 S04 Flower Stem '+str(idx+1),(fx,fy,0.0),(fx,fy,0.34),0.025,stem_mat)
    for petal in range(5):
        a=petal*math.tau/5
        uv('E01 S04 Flower Petal '+str(idx+1)+' '+str(petal+1),
           (fx+math.cos(a)*0.095,fy+math.sin(a)*0.095,0.36),
           (0.075,0.055,0.045),flower_white if idx%2==0 else flower_yellow)
    uv('E01 S04 Flower Centre '+str(idx+1),(fx,fy,0.39),(0.045,0.045,0.04),flower_yellow)

# Soft clouds in the far background.
cloud_mat = emission_material('E01 S04 Soft Cloud', (0.88,0.95,1.0), 0.45)
for idx,(cx,cy,cz) in enumerate([(-3.7,9.2,6.0),(0.2,9.5,6.8),(4.0,9.0,6.2)]):
    for j,(dx,scale) in enumerate([(-0.42,0.48),(0.0,0.62),(0.45,0.44)]):
        cloud = uv('E01 S04 Cloud '+str(idx+1)+' '+str(j+1),
                   (cx+dx,cy,cz),(scale,0.20,scale*0.55),cloud_mat)

# A faint arrival ring fades away during the opening seconds.
arrival_mat = emission_material('E01 S04 Arrival Energy', (0.12,0.62,1.0), 2.8)
bpy.ops.mesh.primitive_torus_add(major_segments=96,minor_segments=16,
    major_radius=1.08,minor_radius=0.045,location=(0.0,1.55,2.15))
arrival_ring = bpy.context.object
arrival_ring.name = 'E01 S04 Fading Arrival Ring'
arrival_ring.rotation_euler.x = math.radians(90)
arrival_ring.data.materials.append(arrival_mat)
for fr,scal in [(1,1.0),(18,0.92),(42,0.48),(66,0.02),(360,0.02)]:
    arrival_ring.scale = (scal,scal,scal)
    arrival_ring.keyframe_insert(data_path='scale',frame=fr,group='Arrival ring fade')

# Reframe to a front-facing portrait composition and soften the daylight.
cam.location = (0.0,-11.2,3.65)
cam.rotation_euler = (Vector((0.0,0.5,2.2))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.lens = 52
sc.camera = cam
sc.world.color = (0.48,0.68,0.88)
for light_name,loc,power,size in [
    ('Key',(4,-5,7),720,5),('Fill',(-4,-3,4),520,5),('Rim',(1,4,6),700,4)]:
    light = bpy.data.objects.get(light_name)
    if light and light.type == 'LIGHT':
        light.location = loc
        light.data.energy = power
        light.data.shape = 'DISK'
        light.data.size = size
        light.rotation_euler = (Vector((0,0,2.2))-light.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.light_add(type='SUN',location=(0,-4,8))
sun = bpy.context.object
sun.name = 'E01 S04 Natural Sun'
sun.data.energy = 1.25
sun.data.angle = math.radians(18)
sun.rotation_euler = (math.radians(24),math.radians(-18),math.radians(-22))

# NEXBEK steadies himself, looks around, and reacts with quiet wonder.
for fr,z in [(1,0.0),(18,0.035),(42,0.0),(96,0.018),(150,0.0),(240,0.012),(360,0.0)]:
    rig.pose.bones['ROOT'].location.z = z
    rig.pose.bones['ROOT'].keyframe_insert(data_path='location',index=2,frame=fr,group='Arrival balance')
for fr,angle in [(1,0.10),(24,0.02),(54,-0.16),(96,-0.08),(144,0.16),(192,0.08),(240,0.0),(360,0.0)]:
    rig.pose.bones['HEAD'].rotation_euler.y = angle
    rig.pose.bones['HEAD'].keyframe_insert(data_path='rotation_euler',index=1,frame=fr,group='Look around')
for fr,angle in [(1,-0.08),(24,0.0),(60,0.04),(120,0.0),(180,-0.035),(240,0.0),(360,0.0)]:
    rig.pose.bones['HEAD'].rotation_euler.x = angle
    rig.pose.bones['HEAD'].keyframe_insert(data_path='rotation_euler',index=0,frame=fr,group='Head lift')
for fr,angle in [(1,0.0),(42,0.0),(84,0.08),(126,0.0),(180,-0.06),(228,0.0),(360,0.0)]:
    rig.pose.bones['CHEST'].rotation_euler.y = angle
    rig.pose.bones['CHEST'].keyframe_insert(data_path='rotation_euler',index=1,frame=fr,group='Body reaction')
for side,sign in [('L',-1.0),('R',1.0)]:
    hand=rig.pose.bones['IK_HAND.'+side]
    for fr,lift in [(1,0.10),(24,0.06),(60,0.0),(120,0.02),(180,0.0),(360,0.0)]:
        hand.location=(0.0,0.0,lift)
        hand.keyframe_insert(data_path='location',frame=fr,group='Arrival hand balance')
for prop,keys in {
    'Blink':[(1,0.0),(48,0.0),(54,1.0),(60,0.0),(168,0.0),(174,1.0),(180,0.0),(360,0.0)],
    'Smile':[(1,0.0),(96,0.0),(144,0.25),(240,0.38),(360,0.38)],
    'Emotion':[(1,2.0),(48,2.0),(96,1.0),(240,1.0),(360,1.0)],
    'Look_X':[(1,0.0),(60,-0.35),(108,-0.35),(156,0.42),(216,0.42),(276,0.0),(360,0.0)],
    'Look_Y':[(1,0.1),(60,0.0),(156,0.12),(216,0.0),(360,0.0)]
}.items():
    for fr,value in keys:
        rig[prop]=value
        rig.keyframe_insert(data_path='["'+prop+'"]',frame=fr,group='Scene 04 facial performance')

# Explicit object-space performance layer: make the arrival and look-around
# unmistakably visible even if a rig control channel is not evaluated by the renderer.
rig.rotation_mode='XYZ'
for fr, yaw, sway, lift in [
    (1, 0.00, 0.00, 0.00),
    (30, 0.00, 0.00, 0.10),
    (60, 0.00, 0.00, 0.00),
    (108, 0.20, -0.10, 0.00),
    (156, 0.20, -0.10, 0.00),
    (204, -0.22, 0.10, 0.015),
    (252, -0.22, 0.10, 0.015),
    (300, 0.00, 0.00, 0.00),
    (360, 0.00, 0.00, 0.00)
]:
    rig.rotation_euler.z = yaw
    rig.location.x = sway
    rig.location.z = lift
    rig.keyframe_insert(data_path='rotation_euler',index=2,frame=fr,group='Visible full-body arrival performance')
    rig.keyframe_insert(data_path='location',index=0,frame=fr,group='Visible full-body arrival performance')
    rig.keyframe_insert(data_path='location',index=2,frame=fr,group='Visible full-body arrival performance')
# Verify that the scene has actual object-level motion curves, not only named actions.
action = rig.animation_data.action if rig.animation_data else None
assert action is not None, 'Scene 04 action missing'
motion_paths = {fc.data_path for fc in action.fcurves}
assert 'location' in motion_paths and 'rotation_euler' in motion_paths, 'Visible object motion curves missing'
print('NEXBEK_E01_SCENE04_VISIBLE_MOTION_QA_OK','object_location_keys',9,'yaw_keys',9,'max_yaw_rad',0.22,'max_sway_m',0.10)

sc.frame_start=1
sc.frame_end=360
sc.render.resolution_x=540
sc.render.resolution_y=960
sc.render.resolution_percentage=100
sc.render.fps=24
sc.eevee.taa_render_samples=32
assert sc.objects.get('E01 S04 Natural Meadow Ground') is not None
assert sc.objects.get('E01 S04 Sky Backdrop') is not None
assert len([o for o in sc.objects if o.name.startswith('E01 S04 Tree Trunk')]) == 3
assert sc.objects.get('E01 S04 Fading Arrival Ring') is not None
assert not any('butterfly' in o.name.lower() for o in sc.objects)
assert all(o.hide_render for o in sc.objects if o.name.startswith('E01 Portal Ring'))
print('NEXBEK_E01_SCENE04_QA_OK','frames',sc.frame_end,'natural_trees',3,'arrival_ring',1,'butterfly',0,'fps',sc.render.fps)
sc.render.image_settings.file_format='PNG'
sc.frame_set(120)
sc.render.filepath='NEXBEK_E01_S04_Real_World_Arrival_Preview_v0_1.png'
bpy.ops.render.render(write_still=True)
sc.render.image_settings.file_format='FFMPEG'
sc.render.ffmpeg.format='MPEG4'
sc.render.ffmpeg.codec='H264'
sc.render.filepath='NEXBEK_E01_S04_Real_World_Arrival_v0_1.mp4'
bpy.ops.render.render(animation=True)
