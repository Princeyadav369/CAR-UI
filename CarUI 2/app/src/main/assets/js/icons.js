const P={car:'M3 13l2-6c.3-.7 1-1 2-1h10c1 0 1.7.3 2 1l2 6v5h-3v-2H6v2H3zM3 13h18M7 14.6h.01M17 14.6h.01',
music:'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',youtube:'M2 7c0-1 1-2 2-2h16c1 0 2 1 2 2v10c0 1-1 2-2 2H4c-1 0-2-1-2-2zM10 9l5 3-5 3z',
phone:'M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4c0 1-1 2-2 2C10 21 3 14 3 5c0-1 1-2 2-2z',apps:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',plus:'M12 5v14M5 12h14',
wifi:'M2 9a15 15 0 0 1 20 0M5 13a10 10 0 0 1 14 0M8.5 16.5a5 5 0 0 1 7 0M12 20h.01',bluetooth:'M7 7l10 10-5 4V3l5 4L7 17',
airplane:'M12 2c1 0 1.5 1 1.5 2v5l8 5v2l-8-2.5V19l2 1.5V22L12 21l-3.5 1v-1.5l2-1.5v-5.5L2.5 16v-2l8-5V4c0-1 .5-2 1.5-2z',
gps:'M12 22s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12zM12 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',hotspot:'M12 11a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM8 16a5 5 0 1 1 8 0M5 19a9 9 0 1 1 14 0',
mute:'M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6',sound:'M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6',display:'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 1v3M12 20v3M1 12h3M20 12h3',
screen:'M3 4h18v13H3zM8 21h8',moon:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z',assistant:'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
sync:'M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4',set:'M4 7h10M18 7h2M4 17h2M10 17h10M16 4v6M8 14v6',close:'M6 6l12 12M18 6L6 18',
prev:'M18 5L8 12l10 7zM6 5v14',play:'M8 4l12 8-12 8z',pause:'M8 5v14M16 5v14',next:'M6 5l10 7-10 7zM18 5v14'};
const icon=n=>`<svg class="i" viewBox="0 0 24 24"><path d="${P[n]||P.apps}"/></svg>`;
