import {tm} from '@/i18n';
import type {LoopMode, Track, TrackProp} from './model';

// One held costume over eight beats. These are ordinary editable tracks in the project.
export const PRESET_BEATS = 8;
const curve = (prop: TrackProp, ...keys: Track['keys']): Track => ({prop, ease: 'ease', keys});
const scale = (...keys: Track['keys']): Track[] => [curve('scaleX', ...keys), curve('scaleY', ...keys)];

export interface MotionPreset {
    label: string;
    loop: LoopMode;
    fps: number;
    tracks: Track[];
}
const repeat = (label: string, fps: number, ...tracks: Track[]): MotionPreset => ({label, loop: 'loop', fps, tracks});
const once = (label: string, fps: number, ...tracks: Track[]): MotionPreset => ({label, loop: 'once', fps, tracks});

export const motionPresets: MotionPreset[] = [
    repeat(tm('轻柔呼吸'), 4,
        curve('scaleX', [0, 100], [4, 97], [8, 100]),
        curve('scaleY', [0, 100], [4, 105], [8, 100]),
        curve('offsetY', [0, 0], [4, 2], [8, 0])),
    repeat(tm('悬浮摆动'), 5,
        curve('offsetY', [0, 0], [4, 14], [8, 0]),
        curve('rotation', [0, -4], [4, 4], [8, -4])),
    repeat(tm('钟摆摇晃'), 7,
        curve('rotation', [0, -16], [4, 16], [8, -16]),
        curve('offsetX', [0, -7], [4, 7], [8, -7])),
    repeat(tm('弹跳落地'), 9,
        curve('offsetY', [0, 0], [1, -4], [2, 17], [4, 38], [6, 17], [7, -4], [8, 0]),
        curve('scaleX', [0, 100], [1, 115], [2, 90], [4, 100], [6, 94], [7, 117], [8, 100]),
        curve('scaleY', [0, 100], [1, 81], [2, 113], [4, 100], [6, 112], [7, 80], [8, 100])),
    repeat(tm('双拍心跳'), 7,
        ...scale([0, 100], [1, 117], [2, 99], [3, 110], [4.5, 100], [8, 100])),
    repeat(tm('原地旋转'), 6, {prop: 'rotation', ease: 'linear', keys: [[0, -180], [8, 180]]}),
    once(tm('弹性登场'), 13,
        ...scale([0, 12], [3.5, 116], [5.5, 94], [7, 102], [8, 100]),
        curve('ghost', [0, 100], [2, 0])),
    once(tm('上浮淡入'), 14,
        curve('offsetY', [0, -36], [6, 3], [8, 0]),
        curve('ghost', [0, 100], [5, 0])),
    once(tm('左侧滑入'), 12,
        curve('offsetX', [0, -95], [5, 8], [7, -2], [8, 0]),
        curve('rotation', [0, -12], [5, 3], [8, 0]),
        curve('ghost', [0, 100], [2, 0])),
    once(tm('急速突进'), 16,
        curve('offsetX', [0, 0], [2, -10], [3.5, 49], [5, 43], [8, 0]),
        curve('scaleX', [0, 100], [2, 84], [3, 135], [4, 95], [8, 100]),
        curve('scaleY', [0, 100], [2, 109], [3, 83], [4, 102], [8, 100])),
    once(tm('受击回弹'), 18,
        curve('offsetX', [0, 0], [1, -15], [3, 6], [4.5, -3], [6, 1], [8, 0]),
        curve('rotation', [0, 0], [1.5, -13], [4, 5], [8, 0]),
        curve('brightness', [0, 0], [1, 42], [4, 0])),
    once(tm('旋转收起'), 12,
        ...scale([0, 100], [2, 110], [8, 5]),
        curve('rotation', [0, 0], [2, -8], [8, 160]),
        curve('ghost', [0, 0], [4, 0], [8, 100]))
];
