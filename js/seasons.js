// Each page picks a season. The season sets the page papers, the backdrop, the light and the foliage.
// page: the paper. ground: a good colour for fields. type: titles printed on the paper. border: signs and trim.
export const SEASONS = {
  spring: {
    backdrop: '#d9d8d1', page: '#47665e', ground: '#adb99a', type: '#ece3cd', border: '#2f4a45',
    bush: '#6f8259', leaf: '#5d7350', bloom: '#e4bdb4', bloomDeep: '#a0605c', bark: '#5b463a',
    sun: '#fff6ea', sunPower: 2.25, sky: '#ffffff', skyPower: 1.75, falling: 'petal',
  },
  summer: {
    backdrop: '#dcd6ca', page: '#864f35', ground: '#dcbc8a', type: '#f1e4c9', border: '#54382a',
    bush: '#7d8a55', leaf: '#6a7a48', bloom: '#b1493f', bloomDeep: '#7c2a2a', bark: '#66503f',
    sun: '#fff0d8', sunPower: 2.35, sky: '#fffaf2', skyPower: 1.7, falling: 'dust',
  },
  autumn: {
    backdrop: '#d8d3c8', page: '#54503a', ground: '#c3bb8e', type: '#eee2c6', border: '#5f3a26',
    bush: '#b5873f', leaf: '#a55f2c', bloom: '#c07a35', bloomDeep: '#873a24', bark: '#54402f',
    sun: '#fff0d9', sunPower: 2.3, sky: '#fff9f0', skyPower: 1.7, falling: 'leaf',
  },
  winter: {
    backdrop: '#d2d7da', page: '#3a5163', ground: '#dbe4e6', type: '#e9e8e0', border: '#6d2f38',
    bush: '#8fa3a3', leaf: '#54706a', bloom: '#a5343b', bloomDeep: '#742029', bark: '#564a46',
    sun: '#fdf8f2', sunPower: 2.15, sky: '#f3f7ff', skyPower: 1.8, falling: 'snow',
  },
  dusk: {
    backdrop: '#d8cdc6', page: '#51425a', ground: '#d3b8a4', type: '#f0e0cd', border: '#33405a',
    bush: '#6d6a80', leaf: '#5f6659', bloom: '#c4897c', bloomDeep: '#8a454b', bark: '#4d3f45',
    sun: '#ffe8d0', sunPower: 2.25, sky: '#fbf0f2', skyPower: 1.65, falling: 'dust',
  },
  night: {
    backdrop: '#1a2133', page: '#222c45', ground: '#4d5f58', type: '#e8dcbf', border: '#8f7746',
    bush: '#47636a', leaf: '#557a80', bloom: '#d8c3b4', bloomDeep: '#a8786c', bark: '#443c48',
    sun: '#dfe6ff', sunPower: 1.9, sky: '#a9bbee', skyPower: 1.45, falling: 'firefly', dark: 1,
  },
};
