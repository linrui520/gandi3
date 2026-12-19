import {build} from 'esbuild';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import test from 'node:test';

const require = createRequire(import.meta.url);
const {trackValueAt, TRACK_PROPS} = require('../../../../vm/src/engine/animation/machine.js');
const out = await build({
    entryPoints: [fileURLToPath(new URL('../motionPresets.ts', import.meta.url))],
    bundle: true, platform: 'node', format: 'esm', write: false,
    plugins: [{name: 'labels', setup (b) {
        b.onResolve({filter: /^@\/i18n$/}, args => ({path: args.path, namespace: 'labels'}));
        b.onLoad({filter: /.*/, namespace: 'labels'}, () => ({contents: 'export const tm = s => s;'}));
    }}]
});
const {motionPresets, PRESET_BEATS} = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].contents).toString('base64'));
test('distinct clip names, six cycles and six single actions', () => {
    assert.equal(new Set(motionPresets.map(p => p.label)).size, 12);
    for (const mode of ['loop', 'once']) assert.equal(motionPresets.filter(p => p.loop === mode).length, 6);
});
for (const preset of motionPresets) {
    test(preset.label, () => {
        assert.ok(preset.fps > 0 && preset.fps <= 60);
        assert.ok(preset.tracks.length > 0);
        assert.equal(new Set(preset.tracks.map(t => t.prop)).size, preset.tracks.length);
        for (const track of preset.tracks) {
            assert.ok(Object.hasOwn(TRACK_PROPS, track.prop));
            let previous = -1;
            for (const [beat, value] of track.keys) {
                assert.ok(beat >= 0 && beat > previous && beat <= PRESET_BEATS);
                assert.equal(trackValueAt(track, beat), value);
                previous = beat;
            }
            for (let i = 0; i <= PRESET_BEATS; i += 0.1) assert.ok(Number.isFinite(trackValueAt(track, i)));
            if (preset.loop === 'loop') {
                const delta = trackValueAt(track, PRESET_BEATS) - trackValueAt(track, 0);
                assert.ok(track.prop === 'rotation' ? delta % 360 === 0 : delta === 0);
            }
        }
    });
}
