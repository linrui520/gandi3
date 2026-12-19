import React, {useEffect, useState} from 'react';
import {LuPlay} from 'react-icons/lu';
import {engine} from '@/vm/engine';
import {canEdit} from '@/collab/session';
import {t, tm} from '@/i18n';
import {toast} from '@/ui/toast';

const choices = [
    ['none', tm('直接切换')], ['fade', tm('交叉淡化')], ['black', tm('淡入黑场')],
    ['left', tm('向左滑出')], ['right', tm('向右滑出')], ['up', tm('向上滑出')], ['down', tm('向下滑出')],
    ['iris', tm('圆形展开')], ['curtain', tm('对开幕布')], ['blinds', tm('百叶窗')], ['diagonal', tm('斜向擦除')],
    ['diamond', tm('菱形展开')], ['zoom', tm('推进淡出')], ['dissolve', tm('方块溶解')],
    ['spin', tm('旋转缩小')], ['pixels', tm('像素化淡出')]
];
const durations = [200, 300, 450, 600, 800, 1000, 1500, 2000];
const current = () => {
    const saved = engine.vm.getGandiConfigProperty('sceneTransition');
    return {
        kind: choices.find(([key]) => key === saved?.kind)?.[0] ?? 'none',
        ms: durations.find(n => n === saved?.ms) ?? 450
    };
};

export const TransitionControls: React.FC = () => {
    const [config, setConfig] = useState(current);
    const active = config.kind !== 'none';
    const readOnly = !canEdit('edit.project');
    useEffect(() => {
        const rt = engine.vm.runtime;
        const refresh = () => setConfig(current());
        rt.on('GANDI_CONFIGS_UPDATE', refresh);
        rt.on('PROJECT_LOADED', refresh);
        return () => {
            rt.removeListener('GANDI_CONFIGS_UPDATE', refresh);
            rt.removeListener('PROJECT_LOADED', refresh);
        };
    }, []);
    const save = (patch: Partial<typeof config>) => {
        if (!canEdit('edit.project')) return;
        const next = {...current(), ...patch};
        engine.vm.runtime.renderer?.cancelSceneTransition?.();
        engine.vm.setGandiConfigProperty('sceneTransition', next);
        setConfig(next);
    };
    const preview = () => {
        if (!engine.vm.runtime.renderer?.beginSceneTransition?.(config, true)) {
            toast.warn(t('请先打开舞台再预览转场'));
        }
    };
    return (
        <div className="sc-transition">
            <label title={t('应用到作品中的所有场景切换')}>
                {t('场景转场')}
                <select value={config.kind} disabled={readOnly} onChange={e => save({kind: e.target.value})}>
                    {choices.map(([key, title]) => <option key={key} value={key}>{t(title)}</option>)}
                </select>
            </label>
            <select aria-label={t('转场时长')} value={config.ms} disabled={!active || readOnly}
                onChange={e => save({ms: Number(e.target.value)})}>
                {durations.map(ms => <option key={ms} value={ms}>{ms / 1000} s</option>)}
            </select>
            <button className="sc-proc-btn" type="button" onClick={preview} disabled={!active}
                title={t('在舞台上预览转场，不切换场景')}><LuPlay size={12} />{t('预览')}</button>
        </div>
    );
};
