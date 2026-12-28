// PROTOTYPE - NOT FOR PRODUCTION
// 보스 방의 자리 잡기 (BOSS-ROOM-001). 지역 파일들이 맨 위에서 부르므로 지역 파일보다 먼저 읽는다. 나머지는 boss-room.js
window.BROOM_PLAN = (() => {
  /**
   * 옛 터(old: 예전 REGION.LAIR)를 문 앞 마당으로 남기고, 지도 동쪽 끝 너머에 큰 방을 잡는다. 지역 파일이 맨 위에서 한 번 부른다.
   * o: col 방이 여럿인 지역에서 몇째 줄인가(0부터, 적으면 방 밖의 바위는 지역이 채운다) · zone 방 구역 · gate 문 앞 칸 구역 · yard 옛 터에 남는 마당 구역 · art 문 그림 이름 · y0 방의 북쪽 칸 · north 옛 터를 북쪽에서 들어가던 곳이면 true(문 바위를 가운데 두고 돌아 들어간다)
   * 돌려주는 것: FW 넓힌 지도 폭 · LAIR 새 방 · ROOM · mv(x, y) 옛 터 안의 자리를 새 방의 자리로(장치 표를 옮길 때) · zoneOf(x, y) 방·문·마당이면 그 이름, 아니면 null
   */
  function plan(W, old, o) {
    const y0 = o.y0, c = (o.col || 0) * 44, LAIR = { x0: W + 5 + c, y0, x1: W + 40 + c, y1: y0 + 25 }, ocx = (old.x0 + old.x1) / 2, ocy = (old.y0 + old.y1) / 2, ncx = (LAIR.x0 + LAIR.x1) / 2, ncy = (LAIR.y0 + LAIR.y1) / 2;
    const sx = o.sx || 34 / (old.x1 - old.x0), sy = o.sy || 24 / (old.y1 - old.y0), fit = (v, was) => Number.isInteger(was) ? Math.round(v) : Math.floor(v) + 0.5;
    const mv = (x, y) => [fit(ncx + (x - ocx) * sx, x), fit(ncy + (y - ocy) * sy, y)];
    const cx = o.cx == null ? Math.round(ocx) : o.cx, dy = o.doorY == null ? Math.round(o.north ? ocy + 2 : old.y0 + 8) : o.doorY; // 문의 발밑: 문 바위의 남쪽 끝
    const ROOM = { zone: o.zone, gate: o.gate, yard: o.yard, landW: W, multi: o.col != null, out: [W + 2 + c, y0 - 3, W + 44 + c - (o.col != null ? 1 : 0), y0 + 29], lair: LAIR, in: [W + 23 + c, y0 + 23.2], front: [cx, dy + 2.4], door: [cx, dy], art: o.art, old, rock: { cx, y: dy, rx: o.rx || 7.2, ry: o.ry || 6.4 }, decor: [] };
    const zoneOf = (x, y) => x >= W ? (o.col == null || (x >= ROOM.out[0] && x <= ROOM.out[2] && y >= ROOM.out[1] && y <= ROOM.out[3]) ? o.zone : null) : y === dy && (x === cx - 1 || x === cx) ? o.gate : x >= old.x0 && x <= old.x1 && y >= old.y0 && y <= old.y1 ? o.yard : null;
    return { FW: W + 44, LAIR, ROOM, mv, zoneOf };
  }
  /** 옛 터 안에 문이 난 바위를 놓는다 (지역의 build가 옛 터를 판 다음에 부른다). 문 앞 두 칸은 비워 둔다 */
  function rock(set, M, T) {
    const K = M.rock; for (let y = Math.floor(K.y - K.ry); y < K.y; y++) for (let x = Math.floor(K.cx - K.rx); x <= Math.ceil(K.cx + K.rx); x++) { const dx = (x + 0.5 - K.cx) / K.rx, dy = (y + 0.5 - K.y) / K.ry; if (dx ** 4 + dy ** 4 < 1 && x >= M.old.x0 + 1 && x <= M.old.x1 - 1 && y >= M.old.y0) set(x, y, T.ROCK); }
  }
  /** 방의 꾸밈을 늘 놓는 자리에 놓는다: 북쪽 가운데 큰 배경, 그 양옆 벽 둘, 동서 가장자리 기둥, 구석의 소품 넷. 그림 이름은 열쇠-back, -wall-a ... props는 소품 이름 넷 */
  function dress(M, key, props) {
    const L = M.lair, cx = (L.x0 + L.x1 + 1) / 2, D = M.decor = [[key + '-back', cx, L.y0 + 1.6, 1], [key + '-wall-a', L.x0 + 5.2, L.y0 + 1.4, 1], [key + '-wall-b', L.x1 - 4.2, L.y0 + 1.4, 1]];
    for (let i = 0; i < 5; i++) { const y = L.y0 + 4.6 + i * 4.75, e = i === 0 || i === 4 ? 0.25 : 0; D.push([key + '-wall-c', L.x0 + 0.5 + e, y], [key + '-wall-c', L.x1 + 0.5 - e, y]); }
    const [a, b, c, d] = props.map(n => key + '-' + n); D.push([a, L.x0 + 3.4, L.y0 + 4.4], [b, L.x1 - 2.2, L.y1 - 2.8], [c, L.x0 + 12.4, L.y0 + 3], [d, L.x0 + 24.4, L.y0 + 3], [b, L.x1 - 2, L.y0 + 4.6], [d, L.x0 + 3, L.y1 - 2.6], [a, L.x0 + 11.4, L.y1 - 0.8], [c, L.x0 + 25.4, L.y1 - 0.8]);
    return M;
  }
  return { plan, rock, dress };
})();
