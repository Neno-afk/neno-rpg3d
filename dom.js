

export const $ = id => document.getElementById(id);

export const stage = $('stage'), canvas = $('gl'), world = $('world');

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
