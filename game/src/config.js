// config.js — fixed numbers for The Last Light of Gull Rock.
// One painted room, 1280 x 800, drawn on a canvas. Nothing here is loaded
// from the network: every value is a literal in this file.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;

// The floor line Mira walks along, and the room's side walls.
export const FLOOR_Y = 648;
export const WALL_LEFT = 40;
export const WALL_RIGHT = 1240;

// Mira's walk speed in pixels per second, and her size.
export const WALK_SPEED = 300;
export const MIRA_HEIGHT = 118;
export const MIRA_WIDTH = 54;

// The Merry Nell reaches the rocks this many seconds after play starts.
export const BOAT_SECONDS = 360;

// Points: one objective each, plus a time bonus on the win.
export const POINTS = { key: 25, oil: 25, fill: 25, light: 25, timeBonus: 100 };

// Dialogue typewriter speed, milliseconds per character.
export const TYPE_MS = 26;

// Colours of the room at dusk.
export const PALETTE = {
  wallTop: '#3a2f4d',
  wallBottom: '#241c33',
  wainscot: '#4a3423',
  floor: '#5b4128',
  floorDark: '#4a341f',
  windowNight: '#0d1b33',
  windowSea: '#16324f',
  moon: '#f4ead0',
  lampGlow: '#ffb347',
  lampCore: '#ffe9a8',
  fire: '#ff7a2f',
  rug: '#7a2e3d',
  rugTrim: '#c9a227',
  wood: '#6b4a2f',
  woodDark: '#4e3421',
  brass: '#c9a227',
  iron: '#2c2c34',
  miraCloak: '#2f6f6a',
  miraCloakDark: '#235550',
  miraSkin: '#e8b98a',
  cat: '#c96f2e',
  catDark: '#a5571f',
  ink: '#efe6d0',
  inkDim: '#b8ab8d',
};
