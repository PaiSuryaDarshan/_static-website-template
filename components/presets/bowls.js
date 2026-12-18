// Preserve the public preset name using the same lesson as the deep spiral wheel.
Lab.bowl.deepSpiralBowl = (target, options = {}) => Lab.wheel.deepSpiral(target, {...options,view:'3d'});
Lab.presets.deepSpiralBowl = Lab.bowl.deepSpiralBowl;
