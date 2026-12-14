"""python tools/extract_motion.py UAL1.glb UAL2.glb > motions/curves.json"""
import json
import struct
import sys
import numpy as np
from scipy.spatial.transform import Rotation, Slerp

FPS = 24


def read_glb(path):
    data = open(path, 'rb').read()
    size = struct.unpack_from('<I', data, 12)[0]
    doc = json.loads(data[20:20+size])
    nodes = doc['nodes']
    parents = {i: p for p, n in enumerate(nodes) for i in n.get('children', [])}

    def floats(index):
        a = doc['accessors'][index]
        view = doc['bufferViews'][a['bufferView']]
        assert a['componentType'] == 5126 and 'byteStride' not in view
        offset = 28 + size + view.get('byteOffset', 0) + a.get('byteOffset', 0)
        return np.frombuffer(data, '<f4', a['count'] * dict(SCALAR=1, VEC3=3, VEC4=4)[a['type']], offset).reshape(a['count'], -1)

    def sample(name):
        anim = next(a for a in doc['animations'] if a['name'] == name)
        tracks = {}
        for c in anim['channels']:
            s = anim['samplers'][c['sampler']]
            assert s.get('interpolation', 'LINEAR') == 'LINEAR'
            tracks[c['target']['node'], c['target']['path']] = floats(s['input']).ravel(), floats(s['output'])
        end = max(t[-1] for t, _ in tracks.values())
        times = np.linspace(0, end, round(end*FPS)+1)
        cache = {}

        def world(i):
            if i in cache:
                return cache[i]
            matrix = np.tile(np.eye(4), (len(times), 1, 1))
            for key, default in [('rotation', [0,0,0,1]), ('translation', [0,0,0]), ('scale', [1,1,1])]:
                v = nodes[i].get(key, default)
                if (i, key) in tracks:
                    t, values = tracks[i, key]
                    if len(t) == 1:
                        v = values[0]
                    elif key == 'rotation':
                        v = Slerp(t, Rotation.from_quat(values))(times.clip(t[0], t[-1])).as_quat()
                    else:
                        v = np.array([np.interp(times, t, col) for col in values.T]).T
                if key == 'rotation':
                    matrix[:, :3, :3] = Rotation.from_quat(v).as_matrix()
                elif key == 'translation':
                    matrix[:, :3, 3] = v
                else:
                    matrix[:, :3, :3] *= np.asarray(v)[..., None, :]
            cache[i] = world(parents[i]) @ matrix if i in parents else matrix
            return cache[i]

        names = ('root', 'pelvis', 'spine_03', 'hand_r', 'hand_l', 'upperarm_r', 'upperarm_l', 'foot_l', 'foot_r')
        return {n['name']: world(i)[:, :3, 3] for i, n in enumerate(nodes) if n['name'] in names}
    return sample



# Standard edition cuts, inclusive first / exclusive last. Contacts chosen
# at hand velocity peaks or maximum extension (24 Hz, zero based).
ATTACKS = {
    'twin': [('Sword_Regular_A', 0, 11, 6), ('Sword_Regular_B', 0, 14, 7), ('Sword_Regular_C', 0, 31, 16)],
    'sword': [('Sword_Regular_B', 0, 14, 7), ('Sword_Regular_A', 0, 11, 6), ('Sword_Dash', 0, 24, 8)],
    'blunt': [('Sword_Heavy_Combo', 48, 80, 64), ('TreeChopping_Loop', 0, 24, 6)],
    'spear': [('Sword_Dash', 0, 24, 8), ('Punch_Cross', 0, 25, 7), ('Punch_Jab', 0, 22, 5)],
    'bow': [('Pistol_Shoot', 0, 16, 1), ('OverhandThrow', 0, 26, 9)],
    'magic': [('Spell_Simple_Enter+Spell_Simple_Shoot', 0, 27, 16), ('OverhandThrow', 0, 30, 9)],
}
WALKS = dict(biped=['Walk_Loop', 'Walk_Formal_Loop'], beast=['Jog_Fwd_Loop', 'Sprint_Loop'],
             slime=['Jump_Land+Jump_Start', 'NinjaJump_Land+NinjaJump_Start'],
             wing=['Swim_Fwd_Loop', 'Swim_Idle_Loop'], boss=['Walk_Carry_Loop', 'Zombie_Walk_Fwd_Loop'])


def unit(v):
    return v / max(np.abs(v).max(), 1e-6)


def curve(v):
    # Remove end drift so clipped actions can return to the idle illustration.
    return unit(v - np.linspace(v[0], v[-1], len(v)))


def extract(family, names, start=0, stop=None, contact=0):
    parts = []
    for name in names.split('+'):
        bank = int(name.startswith(('Sword_', 'Tree', 'Overhand', 'Ninja', 'Walk_Carry', 'Zombie', 'Hit_Knock')))
        d = banks[bank](name)
        if family == 'slime':
            # Join landing to take-off at the lowest hip position.
            low = d['pelvis'][:, 1].argmin()
            cut = slice(0, low+1) if 'Land' in name else slice(low, low+10)
            d = {k: v[cut] for k, v in d.items()}
        parts.append(d)
    pose = {k: np.concatenate([p[k] for p in parts])[start:stop] for k in parts[0]}
    hip = pose['pelvis']
    spine = pose['spine_03'] - hip
    shoulder = pose['upperarm_l'] - pose['upperarm_r']
    yaw = np.unwrap(np.arctan2(shoulder[:, 2], shoulder[:, 0]))
    pitch = np.unwrap(np.arctan2(spine[:, 2], spine[:, 1]))
    hand = pose['hand_l' if names == 'Punch_Jab' else 'hand_r']
    arm = hand - pose['upperarm_l' if names == 'Punch_Jab' else 'upperarm_r']
    swing = curve(np.unwrap(np.arctan2(arm[:, 1], arm[:, 2])))
    rise = curve(hip[:, 1])
    tilt = curve(pitch)
    turn = curve(yaw)
    hit = contact - start
    reach = curve(hand[:, 2] + hip[:, 2])
    if reach[hit] < 0:
        reach *= -1
    if family in ATTACKS:
        # Project depth onto the aim vector. Retain the shoulder turn for the finisher.
        x = 7*reach + 4*curve(hip[:, 2])
        y = 5*rise
        angle = 10*turn + 6*tilt
        if family == 'twin' and names.endswith('_C'):
            angle = np.degrees(yaw[0]-yaw)
            angle -= np.linspace(0, angle[-1]-360, len(angle))
        elif family == 'spear' or names == 'Sword_Dash':
            x, angle = 21*reach - 8*abs(turn), 7*tilt
        elif family == 'blunt':
            angle = -23*curve(hand[:, 1])
            y = 9*rise
        elif family == 'bow':
            x, angle = -14*abs(reach), -10*abs(swing)
        elif family == 'magic':
            y, angle = 15*abs(curve(hand[:, 1])) + 4*abs(rise), 9*tilt
    elif family == 'hit':
        x, y, angle = -abs(curve(pitch)), 3*rise, 10*tilt
    elif family == 'death':
        fall = unit(hip[0, 1]-hip[:, 1])
        x, y, angle = 12*fall, -15*fall, 85*fall
    else:
        stride = unit(pose['foot_l'][:, 2]-pose['foot_r'][:, 2])
        height = hip[:, 1]
        if family == 'wing':
            height = hand[:, 1]
        bounce = unit(height-height.min())
        x, y, angle = 2*stride, 6*bounce, 5*stride
        if family == 'beast':
            angle = 9*tilt
        if family == 'boss':
            angle, y = 4*stride, 4*bounce
        if family == 'wing':
            x, y, angle = 0*stride, 10+14*bounce, 4*swing
        if family == 'slime':
            x, y, angle = 0*stride, 24*bounce, 0*stride
            rise = 4*bounce-3
        hit = int(y.argmin())
    keys = np.stack([x, y, angle, rise*.065, turn*4, swing*68], axis=1)
    return dict(attackId='basic' if family in ATTACKS else family, source=names, frames=len(keys),
                fps=FPS, hitFrame=hit, releaseFrame=max(0, hit-1), keys=keys.round(3).tolist())


if __name__ == '__main__':
    banks = [read_glb(p) for p in sys.argv[1:]]
    result = {f: [extract(f, *cut) for cut in cuts] for f, cuts in ATTACKS.items()}
    for f, names in WALKS.items():
        result[f] = [extract(f, n) for n in names]
    result['hit'] = [extract('hit', n) for n in ('Hit_Chest', 'Hit_Head', 'Hit_Knockback')]
    result['death'] = [extract('death', 'Death01', 0, 32, 24), extract('death', 'Death01', 7, 38, 24)]
    print(json.dumps(result, separators=(',', ':')))
