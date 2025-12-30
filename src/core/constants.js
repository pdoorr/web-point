/**
 * Costanti globali per WebPoint
 */

// Click detection thresholds
export const SHORT_CLICK_THRESHOLD = 200; // ms - long press threshold for videos
export const DRAG_THRESHOLD = 5; // pixels - minimum movement to consider it a drag

// Storage
export const STORAGE_KEY = 'webpoint_project';

// Timeline defaults
export const TIMELINE_DURATION = 10; // seconds
export const TIMELINE_PIXELS_PER_SECOND = 20; // zoom level

// Element defaults
export const DEFAULT_ELEMENT = {
    animation: 'none',
    animationDelay: 0,
    crop: { x: 50, y: 50, scale: 100 }
};

// Video defaults
export const DEFAULT_VIDEO = {
    width: 320,
    height: 240,
    autoplay: false,
    isPlaying: false
};

// Image defaults
export const DEFAULT_IMAGE = {
    width: 300,
    height: 200
};

// Text defaults
export const DEFAULT_TEXT = {
    x: 50,
    y: 50,
    text: 'Titolo',
    color: '#333',
    fontSize: 32,
    width: 0,
    height: 0
};

// Shape defaults
export const DEFAULT_SHAPE = {
    x: 100,
    y: 100,
    color: '#0078d4',
    width: 150,
    height: 100
};
