import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { WORLD_LOCATIONS } from '../game/constants';
import { TrashItem, SapuSapuSpot } from '../types/game';

interface MinimapProps {
  playerPos: THREE.Vector3;
  playerRotationY: number;
  trashItems: TrashItem[];
  sapuSapuSpots: SapuSapuSpot[];
}

const MAP_WIDTH = 176;
const MAP_HEIGHT = 176;
const MAP_CENTER_X = 15;
const MAP_CENTER_Z = 28;
const WORLD_SCALE = 1.35;

const worldToMap = (wx: number, wz: number) => ({
  x: MAP_WIDTH / 2 + (wx - MAP_CENTER_X) * WORLD_SCALE,
  y: MAP_HEIGHT / 2 + (wz - MAP_CENTER_Z) * WORLD_SCALE,
});

function buildStaticMinimapCanvas(): HTMLCanvasElement {
  const offscreen = document.createElement('canvas');
  offscreen.width = MAP_WIDTH;
  offscreen.height = MAP_HEIGHT;
  const ctx = offscreen.getContext('2d')!;

  // Background grass
  ctx.fillStyle = '#1e3a1f';
  ctx.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT);

  // 1. Asphalt Roads
  ctx.strokeStyle = '#374151';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  const r1 = worldToMap(-30, 0);
  const r2 = worldToMap(46, 0);
  ctx.beginPath();
  ctx.moveTo(r1.x, r1.y);
  ctx.lineTo(r2.x, r2.y);
  ctx.stroke();

  // Taman Bunga Senja
  const tTopLeft = worldToMap(46, -14);
  const tBottomRight = worldToMap(78, 14);
  const tWidth = tBottomRight.x - tTopLeft.x;
  const tHeight = tBottomRight.y - tTopLeft.y;

  ctx.fillStyle = '#14532D';
  ctx.fillRect(tTopLeft.x, tTopLeft.y, tWidth, tHeight);

  ctx.strokeStyle = '#F8FAFC';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(tTopLeft.x, tTopLeft.y, tWidth, tHeight);

  const tPathStart = worldToMap(46, 0);
  const tPathEnd = worldToMap(76, 0);
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(tPathStart.x, tPathStart.y);
  ctx.lineTo(tPathEnd.x, tPathEnd.y);
  ctx.stroke();

  const tPlaza = worldToMap(62, 0);
  ctx.fillStyle = '#CBD5E1';
  ctx.beginPath();
  ctx.arc(tPlaza.x, tPlaza.y, 3.8 * WORLD_SCALE, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FB7185';
  for (let fx = 49; fx <= 75; fx += 5) {
    const f1 = worldToMap(fx, -12);
    const f2 = worldToMap(fx, 12);
    ctx.fillRect(f1.x - 1, f1.y - 1, 2, 2);
    ctx.fillRect(f2.x - 1, f2.y - 1, 2, 2);
  }

  // Road to Jembatan 1
  ctx.strokeStyle = '#374151';
  ctx.lineWidth = 9;
  const r3 = worldToMap(-25, 0);
  const r4 = worldToMap(-25, 19.4);
  ctx.beginPath();
  ctx.moveTo(r3.x, r3.y);
  ctx.lineTo(r4.x, r4.y);
  ctx.stroke();

  // Pos Pengetahuan Walkway
  const rPos1 = worldToMap(-2, 0);
  const rPos2 = worldToMap(-2, 9.9);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(rPos1.x, rPos1.y);
  ctx.lineTo(rPos2.x, rPos2.y);
  ctx.stroke();
  ctx.lineWidth = 9;

  // Road to Jembatan 2
  const conn1 = worldToMap(25, 0);
  const conn2 = worldToMap(25, 19.4);
  ctx.beginPath();
  ctx.moveTo(conn1.x, conn1.y);
  ctx.lineTo(conn2.x, conn2.y);
  ctx.stroke();

  // 2. Dirt Road to Empang
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 6;
  ctx.beginPath();
  const dStart = worldToMap(25, 30.6);
  const dEnd = worldToMap(22, 60.5);
  ctx.moveTo(dStart.x, dStart.y);
  ctx.lineTo(dEnd.x, dEnd.y);
  ctx.stroke();

  const pShore = worldToMap(22.0, 60.0);
  ctx.fillStyle = '#78350F';
  ctx.beginPath();
  ctx.arc(pShore.x, pShore.y, 6.0 * WORLD_SCALE, 0, Math.PI * 2);
  ctx.fill();

  // 3. River & Empang
  ctx.fillStyle = '#0284C7';
  const riv1 = worldToMap(-50, 19.5);
  const riv2 = worldToMap(60, 30.5);
  ctx.fillRect(riv1.x, riv1.y, riv2.x - riv1.x, riv2.y - riv1.y);

  const empangPos = worldToMap(22, 76);
  ctx.beginPath();
  ctx.arc(empangPos.x, empangPos.y, 16 * WORLD_SCALE, 0, Math.PI * 2);
  ctx.fill();

  // Bridges
  const drawBridge = (centerX: number, centerZ: number) => {
    const b = worldToMap(centerX, centerZ);
    ctx.fillStyle = '#92400E';
    ctx.fillRect(b.x - 3 * WORLD_SCALE, b.y - 6 * WORLD_SCALE, 6 * WORLD_SCALE, 12 * WORLD_SCALE);
    ctx.strokeStyle = '#FDE68A';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(b.x - 3 * WORLD_SCALE, b.y - 6 * WORLD_SCALE, 6 * WORLD_SCALE, 12 * WORLD_SCALE);
  };
  drawBridge(-25, 25);
  drawBridge(25, 25);

  // River Stairs
  const drawStairs = (centerX: number, edgeZ: number, isNorth: boolean) => {
    const s = worldToMap(centerX, edgeZ);
    const dir = isNorth ? 1 : -1;
    ctx.fillStyle = '#64748B';
    ctx.fillRect(s.x - 3.2 * WORLD_SCALE, isNorth ? s.y : s.y - 3.2 * WORLD_SCALE, 6.4 * WORLD_SCALE, 3.2 * WORLD_SCALE);
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      const stepY = s.y + (dir * i * 0.8) * WORLD_SCALE;
      ctx.moveTo(s.x - 3.2 * WORLD_SCALE, stepY);
      ctx.lineTo(s.x + 3.2 * WORLD_SCALE, stepY);
      ctx.stroke();
    }
  };
  drawStairs(0, 19.4, true);
  drawStairs(0, 30.6, false);

  // 4. Houses
  ctx.fillStyle = '#6B7280';
  const drawHouse = (wx: number, wz: number, w: number, h: number, label?: string) => {
    const p = worldToMap(wx, wz);
    ctx.fillRect(p.x - (w / 2) * WORLD_SCALE, p.y - (h / 2) * WORLD_SCALE, w * WORLD_SCALE, h * WORLD_SCALE);
    if (label) {
      ctx.fillStyle = '#F3F4F6';
      ctx.font = '8px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, p.x, p.y - 4);
      ctx.fillStyle = '#6B7280';
    }
  };
  drawHouse(WORLD_LOCATIONS.RUMAH_SAL.x, WORLD_LOCATIONS.RUMAH_SAL.z, 6, 5, 'Sal');
  drawHouse(WORLD_LOCATIONS.RUMAH_PAK_RT.x, WORLD_LOCATIONS.RUMAH_PAK_RT.z, 8, 6, 'RT');
  drawHouse(WORLD_LOCATIONS.POS_JAGA.x, WORLD_LOCATIONS.POS_JAGA.z, 5, 4, 'Pos');
  drawHouse(WORLD_LOCATIONS.WARUNG_BU_TEJO.x, WORLD_LOCATIONS.WARUNG_BU_TEJO.z, 5, 4);

  // Static NPCs & Landmarks
  ctx.fillStyle = '#3B82F6';
  const pBuTejo = worldToMap(WORLD_LOCATIONS.WARUNG_BU_TEJO.x, WORLD_LOCATIONS.WARUNG_BU_TEJO.z + 1);
  ctx.beginPath();
  ctx.arc(pBuTejo.x, pBuTejo.y, 3.5, 0, Math.PI * 2);
  ctx.fill();

  const pJoko = worldToMap(WORLD_LOCATIONS.POS_RONDA.x, WORLD_LOCATIONS.POS_RONDA.z);
  ctx.beginPath();
  ctx.arc(pJoko.x, pJoko.y, 3.5, 0, Math.PI * 2);
  ctx.fill();

  const pBas = worldToMap(WORLD_LOCATIONS.EMPANG_DOCK.x, WORLD_LOCATIONS.EMPANG_DOCK.z);
  ctx.fillStyle = '#10B981';
  ctx.beginPath();
  ctx.arc(pBas.x, pBas.y, 4, 0, Math.PI * 2);
  ctx.fill();

  const pRT = worldToMap(WORLD_LOCATIONS.RUMAH_PAK_RT.x, WORLD_LOCATIONS.RUMAH_PAK_RT.z + 4.8);
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.arc(pRT.x, pRT.y, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const pSenja = worldToMap(WORLD_LOCATIONS.TAMAN_SENJA.x, WORLD_LOCATIONS.TAMAN_SENJA.z);
  ctx.fillStyle = '#FB7185';
  ctx.beginPath();
  ctx.arc(pSenja.x, pSenja.y, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#FFF1F2';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#FDA4AF';
  ctx.font = 'bold 8px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Senja', pSenja.x, pSenja.y - 6);

  const pAnindya = worldToMap(WORLD_LOCATIONS.ANINDYA.x, WORLD_LOCATIONS.ANINDYA.z);
  ctx.fillStyle = '#14B8A6';
  ctx.beginPath();
  ctx.arc(pAnindya.x, pAnindya.y, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#FDE047';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#5EEAD4';
  ctx.font = 'bold 8px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Anindya', pAnindya.x, pAnindya.y - 6);

  const pTPS = worldToMap(WORLD_LOCATIONS.POS_JAGA.x, WORLD_LOCATIONS.POS_JAGA.z);
  ctx.fillStyle = '#059669';
  ctx.beginPath();
  ctx.arc(pTPS.x, pTPS.y, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#34D399';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#6EE7B7';
  ctx.font = 'bold 8px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('♻️ TPS', pTPS.x, pTPS.y - 6);

  const pBaliho = worldToMap(WORLD_LOCATIONS.PAPAN_PENGUMUMAN_ALAM.x, WORLD_LOCATIONS.PAPAN_PENGUMUMAN_ALAM.z);
  ctx.fillStyle = '#DC2626';
  ctx.beginPath();
  ctx.arc(pBaliho.x, pBaliho.y, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#FDE047';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#FCA5A5';
  ctx.font = 'bold 8px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('📢 Baliho', pBaliho.x, pBaliho.y - 6);

  const pKebun = worldToMap(WORLD_LOCATIONS.KEBUN_WARGA.x, WORLD_LOCATIONS.KEBUN_WARGA.z);
  ctx.fillStyle = '#166534';
  ctx.fillRect(pKebun.x - 14 * WORLD_SCALE, pKebun.y - 12 * WORLD_SCALE, 28 * WORLD_SCALE, 24 * WORLD_SCALE);
  ctx.strokeStyle = '#84CC16';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(pKebun.x - 14 * WORLD_SCALE, pKebun.y - 12 * WORLD_SCALE, 28 * WORLD_SCALE, 24 * WORLD_SCALE);
  ctx.fillStyle = '#BEF264';
  ctx.font = 'bold 8px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌱 Kebun', pKebun.x, pKebun.y - 8);

  // Compass indicator (North)
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('U', MAP_WIDTH - 8, 14);

  return offscreen;
}

export const Minimap: React.FC<MinimapProps> = React.memo(({
  playerPos,
  playerRotationY,
  trashItems,
  sapuSapuSpots,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const staticLayerRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!staticLayerRef.current) {
      staticLayerRef.current = buildStaticMinimapCanvas();
    }

    // Fast single-blit of pre-rendered static map layer
    ctx.drawImage(staticLayerRef.current, 0, 0);

    // Dynamic Trash Items (Orange dots)
    ctx.fillStyle = '#F97316';
    for (let i = 0; i < trashItems.length; i++) {
      const t = trashItems[i];
      const p = worldToMap(t.x, t.z);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dynamic Sapu-Sapu spots (Cyan dots)
    ctx.fillStyle = '#06B6D4';
    for (let i = 0; i < sapuSapuSpots.length; i++) {
      const s = sapuSapuSpots[i];
      if (!s.active) continue;
      const p = worldToMap(s.x, s.z);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dynamic Player SAL marker
    const pPlayer = worldToMap(playerPos.x, playerPos.z);
    ctx.save();
    ctx.translate(pPlayer.x, pPlayer.y);
    ctx.rotate(playerRotationY);
    ctx.fillStyle = 'rgba(239, 68, 68, 0.4)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 14, -Math.PI / 4, Math.PI / 4);
    ctx.fill();

    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }, [playerPos, playerRotationY, trashItems, sapuSapuSpots]);

  return (
    <div className="relative">
      <div className="relative w-40 h-40 sm:w-44 sm:h-44 rounded-2xl overflow-hidden border-2 border-slate-700/80 shadow-2xl bg-slate-900/95">
        <canvas
          ref={canvasRef}
          width={MAP_WIDTH}
          height={MAP_HEIGHT}
          className="w-full h-full block"
        />

        {/* Legend Overlay mini bar */}
        <div className="absolute bottom-0 inset-x-0 bg-slate-950/85 px-2 py-1 flex items-center justify-between text-[9px] text-slate-300">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-500 inline-block" /> Sal
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" /> Warga
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" /> RT
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-pink-400 inline-block" /> Senja
          </span>
        </div>
      </div>
    </div>
  );
});
