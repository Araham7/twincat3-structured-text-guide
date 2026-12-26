/* IAD: the complete machine. It puts every part on its link; the links are in IAD.PLACE (config.js). Load it last. */
(() => {
'use strict';
const IAD = window.STModel.IAD, { put } = IAD;
IAD.system = () => [
  ...put(IAD.column(), 'column'), ...put(IAD.floor(), 'column'), ...put(IAD.arm1(), 'arm1'), ...put(IAD.winch(), 'arm1'), ...put(IAD.arm2(), 'arm2'), ...put(IAD.mast(), 'mast'),
  ...put([...IAD.slide(), ...IAD.gripper()], 'slide'), ...put([...IAD.motors(), ...IAD.encoders(), ...IAD.limitSwitches(), ...IAD.rope()]), ...put(IAD.cables(), 'column')
];
/* cables first: they tell the cabinet where they come in */
IAD.complete = () => { const m = IAD.system(); return [...m, ...IAD.cabinet()]; };
window.STModel.MODELS.iad_complete = () => ({ parts: IAD.complete(), r: 3700, mid: [-450, 1350, -500], view: [-.35, .2], tags: [] });
const look = { r: 2650, mid: [1250, 1650, 0], view: [-.55, .22], tags: [] };
window.STModel.MODELS.iad_machine = () => ({ parts: IAD.system(), ...look });
})();
