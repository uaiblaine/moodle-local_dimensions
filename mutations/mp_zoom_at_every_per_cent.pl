s/(export const zoomValue = [^;]*?=>\n)[^;]*;/$1    String(Math.min(100, Math.max(1, Math.floor(zoom * 100 + 0.01))) \/ 100);/;
