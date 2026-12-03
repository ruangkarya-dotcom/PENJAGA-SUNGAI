import * as THREE from 'three';

// Create a canvas texture with Roblox face
export function createRobloxFaceTexture(
  type: 'sal' | 'pak_rt' | 'bas' | 'warga' | 'kunti' | 'senja' | 'ustadz' | 'raim' | 'anindya' | 'hana' | 'bu_tejo',
  skinColorHex?: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  // Skin background
  if (skinColorHex !== undefined) {
    ctx.fillStyle = `#${skinColorHex.toString(16).padStart(6, '0')}`;
  } else if (type === 'kunti') {
    ctx.fillStyle = '#E2E8F0'; // pale ghostly
  } else if (type === 'pak_rt' || type === 'ustadz') {
    ctx.fillStyle = '#C27838'; // warm authentic Indonesian tan skin
  } else if (type === 'senja' || type === 'anindya' || type === 'hana' || type === 'bu_tejo') {
    ctx.fillStyle = '#FED7AA'; // soft gentle fair skin
  } else if (type === 'raim' || type === 'bas') {
    ctx.fillStyle = '#F59E0B'; // warm relaxed sun-kissed skin
  } else {
    ctx.fillStyle = '#FBBF24'; // classic friendly warm tone
  }
  ctx.fillRect(0, 0, 128, 128);

  if (type === 'kunti') {
    // Eerie red eyes and shadowy mouth
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(36, 48, 8, 0, Math.PI * 2);
    ctx.arc(92, 48, 8, 0, Math.PI * 2);
    ctx.fill();

    // Dark sunken eyes shadow
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(36, 48, 12, 0, Math.PI * 2);
    ctx.arc(92, 48, 12, 0, Math.PI * 2);
    ctx.stroke();

    // Sinister mouth
    ctx.strokeStyle = '#7F1D1D';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(64, 82, 18, 0, Math.PI);
    ctx.stroke();
  } else if (type === 'senja') {
    // === SENJA (GADIS DESA SUKAMAJU: SEDERHANA, MANIS & BERSIH) ===
    // Natural warm dark brown eyes
    ctx.fillStyle = '#1C1917';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(33, 56, 14, 18, 4) : ctx.fillRect(33, 56, 14, 18);
    ctx.roundRect ? ctx.roundRect(81, 56, 14, 18, 4) : ctx.fillRect(81, 56, 14, 18);
    ctx.fill();

    // Natural clean catchlight (single soft white gleam)
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(37, 60, 3.5, 0, Math.PI * 2);
    ctx.arc(85, 60, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Natural gentle eyelashes
    ctx.strokeStyle = '#292524';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(30, 56);
    ctx.lineTo(48, 55);
    ctx.moveTo(80, 55);
    ctx.lineTo(98, 56);
    ctx.stroke();

    // Natural soft dark eyebrows
    ctx.strokeStyle = '#44403C';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(31, 46);
    ctx.quadraticCurveTo(40, 42, 49, 47);
    ctx.moveTo(79, 47);
    ctx.quadraticCurveTo(88, 42, 97, 46);
    ctx.stroke();

    // Gentle natural blush on cheeks (warm and subtle, no sparkles)
    ctx.fillStyle = 'rgba(251, 113, 133, 0.35)';
    ctx.beginPath();
    ctx.arc(26, 76, 8, 0, Math.PI * 2);
    ctx.arc(102, 76, 8, 0, Math.PI * 2);
    ctx.fill();

    // Sweet natural smiling lips
    ctx.fillStyle = '#E11D48';
    ctx.beginPath();
    ctx.arc(64, 88, 10, 0.1, Math.PI - 0.1);
    ctx.fill();
    ctx.fillStyle = '#FDA4AF';
    ctx.beginPath();
    ctx.arc(63, 90, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'anindya') {
    // === ANINDYA (PENGUJI BERPARAS CANTIK, CERDAS & RAMAH) ===
    // Sparkling hazel-amber eyes with double catchlights
    ctx.fillStyle = '#064E3B'; // Deep emerald-hazel
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(31, 41, 15, 21, 5) : ctx.fillRect(31, 41, 15, 21);
    ctx.roundRect ? ctx.roundRect(82, 41, 15, 21, 5) : ctx.fillRect(82, 41, 15, 21);
    ctx.fill();

    // Catchlight twin sparkles
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(35, 45, 4.5, 0, Math.PI * 2);
    ctx.arc(86, 45, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(41, 55, 2.5, 0, Math.PI * 2);
    ctx.arc(92, 55, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Elegant long curved eyelashes
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(28, 41);
    ctx.lineTo(46, 39);
    ctx.lineTo(49, 36);
    ctx.moveTo(82, 39);
    ctx.lineTo(100, 41);
    ctx.lineTo(103, 36);
    ctx.stroke();

    // Gentle curved intelligence eyebrows
    ctx.strokeStyle = '#451A03';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(28, 31);
    ctx.quadraticCurveTo(38, 26, 48, 32);
    ctx.moveTo(80, 32);
    ctx.quadraticCurveTo(90, 26, 100, 31);
    ctx.stroke();

    // Charming gentle smile with glossy coral-pink lips
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.arc(64, 76, 12, 0.1, Math.PI - 0.1);
    ctx.fill();
    ctx.strokeStyle = '#E11D48';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Soft radiant blush on cheeks
    ctx.fillStyle = 'rgba(244, 63, 94, 0.40)';
    ctx.beginPath();
    ctx.arc(24, 64, 9, 0, Math.PI * 2);
    ctx.arc(104, 64, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'hana') {
    // === MBAK HANA (FLORIST TOKO BUNGA MEKAR ASRI YANG RAMAH & CERIA) ===
    // 1. Sparkling warm amber-green eyes
    ctx.fillStyle = '#047857'; // emerald green iris
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(32, 42, 14, 20, 5) : ctx.fillRect(32, 42, 14, 20);
    ctx.roundRect ? ctx.roundRect(82, 42, 14, 20, 5) : ctx.fillRect(82, 42, 14, 20);
    ctx.fill();

    // Catchlight sparkles
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(36, 46, 4, 0, Math.PI * 2);
    ctx.arc(86, 46, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(42, 56, 2, 0, Math.PI * 2);
    ctx.arc(92, 56, 2, 0, Math.PI * 2);
    ctx.fill();

    // Cute eyelashes
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(30, 42);
    ctx.lineTo(46, 41);
    ctx.lineTo(49, 38);
    ctx.moveTo(82, 41);
    ctx.lineTo(98, 42);
    ctx.lineTo(101, 38);
    ctx.stroke();

    // Neat chestnut eyebrows
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(30, 32);
    ctx.quadraticCurveTo(39, 27, 48, 33);
    ctx.moveTo(80, 33);
    ctx.quadraticCurveTo(89, 27, 98, 32);
    ctx.stroke();

    // Cheerful warm florist smile
    ctx.fillStyle = '#F43F5E';
    ctx.beginPath();
    ctx.arc(64, 76, 12, 0.1, Math.PI - 0.1);
    ctx.fill();
    ctx.strokeStyle = '#BE123C';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Sweet blush on cheeks with tiny floral dot
    ctx.fillStyle = 'rgba(251, 113, 133, 0.45)';
    ctx.beginPath();
    ctx.arc(24, 64, 9, 0, Math.PI * 2);
    ctx.arc(104, 64, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'pak_rt') {
    // === PAK RT (KETUA LINGKUNGAN BERWIBAWA & RAMAH) ===
    // 1. Laugh lines / kerutan samping mata
    ctx.strokeStyle = '#854D0E';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, 46);
    ctx.lineTo(26, 48);
    ctx.moveTo(20, 52);
    ctx.lineTo(27, 51);
    ctx.moveTo(108, 46);
    ctx.lineTo(102, 48);
    ctx.moveTo(108, 52);
    ctx.lineTo(101, 51);
    ctx.stroke();

    // 2. Eyes
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(34, 44, 12, 16);
    ctx.fillRect(82, 44, 12, 16);
    // Eye shine highlights
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(36, 46, 4, 5);
    ctx.fillRect(84, 46, 4, 5);

    // 3. Salt & Pepper Eyebrows (Berwibawa)
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(26, 30, 24, 7);
    ctx.fillRect(78, 30, 24, 7);
    ctx.fillStyle = '#94A3B8'; // grey strands
    ctx.fillRect(30, 32, 10, 3);
    ctx.fillRect(88, 32, 10, 3);

    // 4. Kacamata Baca Pak RT (Frame Emas Elegan)
    ctx.strokeStyle = '#F59E0B'; // Gold wireframe
    ctx.lineWidth = 3;
    // Left rim
    ctx.strokeRect(28, 38, 24, 26);
    // Right rim
    ctx.strokeRect(76, 38, 24, 26);
    // Nose bridge
    ctx.beginPath();
    ctx.moveTo(52, 48);
    ctx.lineTo(76, 48);
    ctx.stroke();

    // 5. Kumis Tebal Ikonik Pak RT (Thick curved mustache)
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.moveTo(34, 76);
    ctx.quadraticCurveTo(64, 68, 94, 76);
    ctx.quadraticCurveTo(98, 86, 64, 84);
    ctx.quadraticCurveTo(30, 86, 34, 76);
    ctx.fill();

    // 6. Warm friendly smile under mustache
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(64, 88, 14, 0.2, Math.PI - 0.2);
    ctx.stroke();

    // 7. Warm Rosy Cheeks
    ctx.fillStyle = 'rgba(217, 119, 6, 0.4)';
    ctx.beginPath();
    ctx.arc(24, 64, 8, 0, Math.PI * 2);
    ctx.arc(104, 64, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'ustadz') {
    // === USTADZ MANSUR (IMAM MUSHOLA YANG RAMAH & BIJAKSANA) ===
    // 1. Calm, peaceful eyes
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(34, 46, 12, 14);
    ctx.fillRect(82, 46, 12, 14);
    // Eye shine highlights
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(36, 48, 4, 4);
    ctx.fillRect(84, 48, 4, 4);

    // 2. Soft, neat eyebrows
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(28, 36, 22, 5);
    ctx.fillRect(78, 36, 22, 5);

    // 3. Gentle smile
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(64, 76, 14, 0.1, Math.PI - 0.1);
    ctx.stroke();

    // 4. Neatly trimmed Islamic goatee / jenggot tipis rapi di dagu
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.moveTo(56, 86);
    ctx.lineTo(72, 86);
    ctx.lineTo(67, 104);
    ctx.lineTo(61, 104);
    ctx.closePath();
    ctx.fill();

    // Mustache (tipis santun)
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(44, 70, 16, 4);
    ctx.fillRect(68, 70, 16, 4);

    // Warm subtle cheeks
    ctx.fillStyle = 'rgba(217, 119, 6, 0.35)';
    ctx.beginPath();
    ctx.arc(26, 64, 8, 0, Math.PI * 2);
    ctx.arc(102, 64, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'bas') {
    // === BAS: SAHABAT MANCING MODERN (COOL, TRENDY, CONFIDENT) ===
    // 1. Cool anime-style confident eyes
    ctx.fillStyle = '#0F172A'; // deep dark navy
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(32, 44, 15, 19, 4) : ctx.fillRect(32, 44, 15, 19);
    ctx.roundRect ? ctx.roundRect(81, 44, 15, 19, 4) : ctx.fillRect(81, 44, 15, 19);
    ctx.fill();

    // Iris color accent (vibrant cyan ring at bottom of eye)
    ctx.fillStyle = '#0284C7';
    ctx.beginPath();
    ctx.arc(39, 56, 5, 0, Math.PI);
    ctx.arc(88, 56, 5, 0, Math.PI);
    ctx.fill();

    // Dual Catchlight shines (sparkle)
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(36, 48, 4, 0, Math.PI * 2);
    ctx.arc(85, 48, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(42, 57, 2, 0, Math.PI * 2);
    ctx.arc(91, 57, 2, 0, Math.PI * 2);
    ctx.fill();

    // 2. Confident arched eyebrows
    ctx.strokeStyle = '#1E1B18';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(28, 34);
    ctx.lineTo(50, 37);
    ctx.moveTo(78, 37);
    ctx.lineTo(100, 34);
    ctx.stroke();

    // 3. Charming confident smirk / relaxed half-grin
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(65, 76, 14, 0.1, Math.PI - 0.2);
    ctx.stroke();

    // White teeth gleam highlight
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(68, 77, 6, 0.2, Math.PI - 0.6);
    ctx.fill();

    // 4. Subtle healthy sun-kissed cheek blush
    ctx.fillStyle = 'rgba(234, 88, 12, 0.25)';
    ctx.beginPath();
    ctx.arc(26, 65, 9, 0, Math.PI * 2);
    ctx.arc(102, 65, 9, 0, Math.PI * 2);
    ctx.fill();

    // 5. Silver magnetic ear stud on ear edge
    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.arc(6, 68, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'raim') {
    // === RAIM (ANAK NONGKRONG SANTAI MAIN GITAR DI SAUNG) ===
    // Happy relaxed eyes (crescent shape in music groove)
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(38, 48, 11, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(90, 48, 11, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    // Relaxed eyebrows
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(26, 32);
    ctx.lineTo(48, 35);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(80, 35);
    ctx.lineTo(102, 32);
    ctx.stroke();

    // Friendly singing/chilled smiling mouth
    ctx.fillStyle = '#E11D48';
    ctx.beginPath();
    ctx.arc(64, 75, 15, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Teeth highlight
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(55, 75, 18, 5);

    // Subtle chilled cheek blush
    ctx.fillStyle = 'rgba(249, 115, 22, 0.3)';
    ctx.beginPath();
    ctx.arc(26, 66, 8, 0, Math.PI * 2);
    ctx.arc(102, 66, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'bu_tejo') {
    // === BU TEJO (PEMILIK WARTEG BAHARI RAMAH, HANGAT & GESIT) ===
    // 1. Warm kind motherly eyes with catchlights
    ctx.fillStyle = '#1E1B18';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(32, 44, 15, 18, 4) : ctx.fillRect(32, 44, 15, 18);
    ctx.roundRect ? ctx.roundRect(81, 44, 15, 18, 4) : ctx.fillRect(81, 44, 15, 18);
    ctx.fill();

    // Catchlight sparkles
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(36, 48, 4.5, 0, Math.PI * 2);
    ctx.arc(85, 48, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Gentle smile lines (kerutan halus ibu ramah di sudut mata)
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(22, 48); ctx.lineTo(28, 50);
    ctx.moveTo(22, 54); ctx.lineTo(29, 53);
    ctx.moveTo(106, 48); ctx.lineTo(100, 50);
    ctx.moveTo(106, 54); ctx.lineTo(99, 53);
    ctx.stroke();

    // Curved eyebrows
    ctx.strokeStyle = '#451A03';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(28, 34); ctx.quadraticCurveTo(38, 28, 48, 34);
    ctx.moveTo(80, 34); ctx.quadraticCurveTo(90, 28, 100, 34);
    ctx.stroke();

    // Warm rosy cheeks
    ctx.fillStyle = 'rgba(234, 88, 12, 0.4)';
    ctx.beginPath();
    ctx.arc(24, 66, 10, 0, Math.PI * 2);
    ctx.arc(104, 66, 10, 0, Math.PI * 2);
    ctx.fill();

    // Wide radiant motherly smile with red lipstick
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.arc(64, 76, 15, 0.1, Math.PI - 0.1);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF'; // teeth
    ctx.fillRect(54, 76, 20, 4);

    // Gold hoop earrings on sides
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(8, 62, 6, 0, Math.PI * 2);
    ctx.arc(120, 62, 6, 0, Math.PI * 2);
    ctx.stroke();
  } else if (type === 'sal') {
    // === SAL (PENJAGA ALAM DESA: BERSEMANGAT, BERANI & RAMAH) ===
    // Expressive deep dark-espresso eyes with dual catchlights
    ctx.fillStyle = '#18181B';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(32, 42, 16, 20, 4) : ctx.fillRect(32, 42, 16, 20);
    ctx.roundRect ? ctx.roundRect(80, 42, 16, 20, 4) : ctx.fillRect(80, 42, 16, 20);
    ctx.fill();

    // Natural iris amber highlight ring
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Primary bright catchlight
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(36, 46, 4, 0, Math.PI * 2);
    ctx.arc(84, 46, 4, 0, Math.PI * 2);
    ctx.fill();
    // Secondary softer catchlight
    ctx.beginPath();
    ctx.arc(42, 54, 2, 0, Math.PI * 2);
    ctx.arc(90, 54, 2, 0, Math.PI * 2);
    ctx.fill();

    // Determined masculine eyebrows
    ctx.fillStyle = '#27272A';
    ctx.beginPath();
    ctx.moveTo(28, 36);
    ctx.lineTo(49, 32);
    ctx.lineTo(49, 37);
    ctx.lineTo(28, 40);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(79, 32);
    ctx.lineTo(100, 36);
    ctx.lineTo(100, 40);
    ctx.lineTo(79, 37);
    ctx.closePath();
    ctx.fill();

    // Confident, warm guardian smile with teeth highlight
    ctx.fillStyle = '#B91C1C';
    ctx.beginPath();
    ctx.arc(64, 76, 15, 0.1, Math.PI - 0.1);
    ctx.fill();
    ctx.strokeStyle = '#18181B';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Upper teeth gleam
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(56, 76, 16, 4);

    // Subtle sun-kissed cheek warmth
    ctx.fillStyle = 'rgba(234, 88, 12, 0.28)';
    ctx.beginPath();
    ctx.arc(24, 68, 8, 0, Math.PI * 2);
    ctx.arc(104, 68, 8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Warga: Energetic friendly Roblox face
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(32, 44, 14, 18);
    ctx.fillRect(82, 44, 14, 18);
    // White eye highlights
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(34, 46, 5, 6);
    ctx.fillRect(84, 46, 5, 6);
    // Eyebrows
    ctx.fillStyle = '#451A03';
    ctx.fillRect(30, 34, 18, 5);
    ctx.fillRect(80, 34, 18, 5);
    // Big open friendly smile
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.arc(64, 76, 18, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 4;
    ctx.stroke();
    // Teeth
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(52, 76, 24, 7);
    // Rosy cheeks
    ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
    ctx.beginPath();
    ctx.arc(22, 68, 10, 0, Math.PI * 2);
    ctx.arc(106, 68, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

// Generate an authentic Indonesian Batik shirt texture for Pak RT
export function createPakRtBatikTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Base Batik Golden-Brown Sogaran
  ctx.fillStyle = '#78350F';
  ctx.fillRect(0, 0, 256, 256);

  // Traditional Parang / Kawung repeating batik motif
  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 32) {
      // Golden diamond motif
      ctx.fillStyle = '#D97706';
      ctx.beginPath();
      ctx.moveTo(x + 16, y + 2);
      ctx.lineTo(x + 30, y + 16);
      ctx.lineTo(x + 16, y + 30);
      ctx.lineTo(x + 2, y + 16);
      ctx.closePath();
      ctx.fill();

      // Inner dark brown detail
      ctx.fillStyle = '#451A03';
      ctx.beginPath();
      ctx.moveTo(x + 16, y + 8);
      ctx.lineTo(x + 24, y + 16);
      ctx.lineTo(x + 16, y + 24);
      ctx.lineTo(x + 8, y + 16);
      ctx.closePath();
      ctx.fill();

      // Golden center dot
      ctx.fillStyle = '#FDE047';
      ctx.fillRect(x + 14, y + 14, 4, 4);
    }
  }

  // Batik Shirt Placket & Buttons (Vertical center front)
  ctx.fillStyle = '#451A03';
  ctx.fillRect(116, 0, 24, 256);

  ctx.fillStyle = '#92400E';
  ctx.fillRect(120, 0, 16, 256);

  // Pearl / Gold buttons down the shirt
  for (let by = 50; by < 240; by += 45) {
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(128, by, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(127, by - 1, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Formal Shirt Collar (Kerah Baju Batik) at top
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.moveTo(80, 0);
  ctx.lineTo(128, 48);
  ctx.lineTo(176, 0);
  ctx.lineTo(150, 0);
  ctx.lineTo(128, 25);
  ctx.lineTo(106, 0);
  ctx.closePath();
  ctx.fill();

  // Left Chest Pocket (Saku Batik with Official Pen)
  ctx.fillStyle = '#451A03';
  ctx.fillRect(38, 75, 42, 48);
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 2;
  ctx.strokeRect(38, 75, 42, 48);

  // Pen clipped into pocket (silver/gold clip)
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(50, 60, 6, 25);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(56, 62, 3, 16);
  ctx.fillRect(50, 58, 6, 4);

  // Right Chest: RT Badge / Lencana Jabatan Emas ("RT")
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.rect(175, 80, 44, 26);
  ctx.fill();
  ctx.strokeStyle = '#B45309';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Badge text "RT"
  ctx.fillStyle = '#78350F';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('RT', 197, 93);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

// Create an overhead 3D floating title for Pak RT
export function createPakRtOverheadBadge(): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  // Background bubble pill
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(12, 12, 360, 104, 16) : ctx.fillRect(12, 12, 360, 104);
  ctx.fill();

  // Gold border
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Star and Name
  ctx.fillStyle = '#FBBF24';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('★ PAK RT ★', 192, 46);

  // Subtitle
  ctx.fillStyle = '#E2E8F0';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Ketua Lingkungan', 192, 86);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  const spriteMat = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(1.85, 0.62, 1);
  sprite.position.y = 0.86;
  return sprite;
}

// Create an overhead 3D floating title for Senja
export function createSenjaOverheadBadge(): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(16, 16, 352, 96, 16) : ctx.fillRect(16, 16, 352, 96);
  ctx.fill();

  ctx.strokeStyle = '#F472B6';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🌸 SENJA 🌸', 192, 50);

  ctx.fillStyle = '#FBCFE8';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('Gadis Taman Sukamaju', 192, 84);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  const spriteMat = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(1.85, 0.62, 1);
  sprite.position.y = 0.82;
  return sprite;
}

// Generate Senja's new outfit texture (Kemeja santai kotak-kotak pastel bernuansa senja dengan kaos dalaman putih)
export function createSenjaClothingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // 1. Base Warm Cream / Ivory Background
  ctx.fillStyle = '#FFF7ED'; // Soft warm cream
  ctx.fillRect(0, 0, 256, 256);

  // 2. Charming Pastel Gingham / Plaid Grid (Nuansa Peach & Apricot Senja)
  const gridSize = 24;
  ctx.fillStyle = 'rgba(251, 146, 60, 0.28)'; // Soft Apricot Peach
  for (let x = 0; x < 256; x += gridSize * 2) {
    ctx.fillRect(x, 0, gridSize, 256);
  }
  for (let y = 0; y < 256; y += gridSize * 2) {
    ctx.fillRect(0, y, 256, gridSize);
  }

  // Intersections darker warm tone
  ctx.fillStyle = 'rgba(234, 88, 12, 0.20)';
  for (let x = 0; x < 256; x += gridSize * 2) {
    for (let y = 0; y < 256; y += gridSize * 2) {
      ctx.fillRect(x, y, gridSize, gridSize);
    }
  }

  // Thin highlight lines along plaid
  ctx.strokeStyle = 'rgba(253, 186, 116, 0.6)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x < 256; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 0; y < 256; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  // 3. White Inner T-shirt peeking through collar center
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(100, 0);
  ctx.lineTo(156, 0);
  ctx.lineTo(142, 60);
  ctx.lineTo(114, 60);
  ctx.closePath();
  ctx.fill();

  // Inner crewneck collar curve
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(128, -10, 42, 0.2, Math.PI - 0.2);
  ctx.stroke();

  // 4. Kemeja Lapel / Placket Tengah dengan Kancing Kayu
  ctx.fillStyle = '#FED7AA';
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(116, 55, 24, 195, 3) : ctx.fillRect(116, 55, 24, 195);
  ctx.fill();
  ctx.strokeStyle = '#F97316';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Kancing Kayu Cokelat Kecil
  for (let y = 78; y <= 230; y += 36) {
    ctx.fillStyle = '#78350F';
    ctx.beginPath();
    ctx.arc(128, y, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(126, y - 1, 4, 2);
  }

  // Kerah Kemeja Kiri & Kanan (Shirt Collars)
  ctx.fillStyle = '#FFEDD5';
  ctx.strokeStyle = '#EA580C';
  ctx.lineWidth = 1.8;
  // Kerah kiri
  ctx.beginPath();
  ctx.moveTo(96, 0);
  ctx.lineTo(116, 62);
  ctx.lineTo(84, 45);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Kerah kanan
  ctx.beginPath();
  ctx.moveTo(160, 0);
  ctx.lineTo(140, 62);
  ctx.lineTo(172, 45);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 5. Saku Kemeja Santai di Dada Kiri
  ctx.fillStyle = 'rgba(254, 215, 170, 0.95)';
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(40, 105, 42, 48, 4) : ctx.fillRect(40, 105, 42, 48);
  ctx.fill();
  ctx.strokeStyle = '#FB923C';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Detail kancing saku
  ctx.fillStyle = '#78350F';
  ctx.beginPath();
  ctx.arc(61, 114, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // 6. Hemline bawah kemeja
  ctx.strokeStyle = '#F97316';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 252);
  ctx.lineTo(256, 252);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

// Generate Bu Tejo's authentic Warteg Bahari Daster & Apron outfit texture
export function createBuTejoClothingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // 1. Base Indonesian Floral Daster Top (Warm Amber-Terracotta with batik/flower motifs)
  ctx.fillStyle = '#C2410C';
  ctx.fillRect(0, 0, 256, 256);

  // Floral daster pattern
  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 32) {
      ctx.fillStyle = '#FED7AA';
      ctx.beginPath();
      ctx.arc(x + 16, y + 16, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FB923C';
      ctx.beginPath();
      ctx.arc(x + 8, y + 16, 3, 0, Math.PI * 2);
      ctx.arc(x + 24, y + 16, 3, 0, Math.PI * 2);
      ctx.arc(x + 16, y + 8, 3, 0, Math.PI * 2);
      ctx.arc(x + 16, y + 24, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 2. CELEMEK WARTEG BAHARI (Fresh Emerald Green & Gold Trim Apron)
  ctx.fillStyle = '#059669'; // Emerald green warteg apron
  ctx.beginPath();
  ctx.moveTo(60, 0);
  ctx.lineTo(196, 0);
  ctx.lineTo(210, 256);
  ctx.lineTo(46, 256);
  ctx.closePath();
  ctx.fill();

  // Gold trim border down sides of apron
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Yellow center chest stripe
  ctx.fillStyle = '#FDE047';
  ctx.fillRect(116, 0, 24, 256);

  // Front Apron Pocket ("NOTA & PULPEN WARUNG")
  ctx.fillStyle = '#047857';
  ctx.fillRect(72, 140, 112, 85);
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 3;
  ctx.strokeRect(72, 140, 112, 85);

  // Notebook sticking out of pocket ("NOTA WARTEG")
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(80, 115, 48, 35);
  ctx.strokeStyle = '#0284C7';
  ctx.lineWidth = 2;
  ctx.strokeRect(80, 115, 48, 35);
  ctx.fillStyle = '#0284C7';
  ctx.font = 'bold 10px sans-serif';
  ctx.fillText('NOTA', 86, 130);

  // Red pen sticking out of pocket
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(145, 100, 8, 45);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(145, 110, 8, 4);

  // Apron Neck Strap
  ctx.strokeStyle = '#047857';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(68, 0);
  ctx.lineTo(95, -20);
  ctx.moveTo(188, 0);
  ctx.lineTo(161, -20);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

// Create an overhead 3D floating title for Bu Tejo
export function createBuTejoOverheadBadge(): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(6, 95, 70, 0.90)'; // Emerald green warteg badge
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(12, 12, 360, 104, 18) : ctx.fillRect(12, 12, 360, 104);
  ctx.fill();

  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#FEF08A';
  ctx.font = 'bold 36px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🍲 BU TEJO 🍲', 192, 48);

  ctx.fillStyle = '#A7F3D0';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Pemilik Warteg Bahari', 192, 86);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  const spriteMat = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(1.9, 0.65, 1);
  sprite.position.y = 0.82;
  return sprite;
}

// Create an overhead 3D floating title for Ustadz Mansur
export function createUstadzOverheadBadge(): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(6, 78, 59, 0.90)';
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(12, 12, 360, 104, 16) : ctx.fillRect(12, 12, 360, 104);
  ctx.fill();

  ctx.strokeStyle = '#34D399';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#6EE7B7';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('★ USTADZ MANSUR ★', 192, 46);

  ctx.fillStyle = '#ECFDF5';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Imam Mushola Al-Barokah', 192, 86);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  const spriteMat = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(1.95, 0.65, 1);
  sprite.position.y = 0.86;
  return sprite;
}

// Create an overhead 3D floating title for Anindya
export function createAnindyaOverheadBadge(): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  // Sage-teal card background
  ctx.fillStyle = 'rgba(13, 148, 136, 0.92)';
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(12, 12, 360, 104, 16) : ctx.fillRect(12, 12, 360, 104);
  ctx.fill();

  ctx.strokeStyle = '#FDE047';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#FEF08A';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🌿 ANINDYA 🌿', 192, 46);

  ctx.fillStyle = '#F0FDFA';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Penguji Pengetahuan Alam', 192, 86);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  const spriteMat = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(1.95, 0.65, 1);
  sprite.position.y = 0.82;
  return sprite;
}

// Generate Mbak Hana's authentic Florist Toko Bunga outfit texture
export function createHanaClothingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // 1. Base Pastel Pink Floral Blouse
  ctx.fillStyle = '#FCE7F3'; // Soft pastel rose pink blouse
  ctx.fillRect(0, 0, 256, 256);

  // Delicate floral pattern on blouse
  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 32) {
      ctx.fillStyle = '#F472B6';
      ctx.beginPath();
      ctx.arc(x + 16, y + 16, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 2. CELEMEK FLORIST HIJAU ZAMRUD (Emerald Green Florist Apron)
  ctx.fillStyle = '#047857'; // Deep emerald green apron
  ctx.beginPath();
  ctx.moveTo(56, 0);
  ctx.lineTo(200, 0);
  ctx.lineTo(212, 256);
  ctx.lineTo(44, 256);
  ctx.closePath();
  ctx.fill();

  // Yellow/Gold contrast stitching along apron edge
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Cross-back brown leather apron straps
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(58, 0);
  ctx.lineTo(198, 256);
  ctx.moveTo(198, 0);
  ctx.lineTo(58, 256);
  ctx.stroke();

  // 3. Large Front Apron Tool Pocket
  ctx.fillStyle = '#065F46'; // Darker green pocket
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(50, 110, 156, 110, 8) : ctx.fillRect(50, 110, 156, 110);
  ctx.fill();
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Divided pocket seam line
  ctx.strokeStyle = '#047857';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(128, 110);
  ctx.lineTo(128, 220);
  ctx.stroke();

  // Gardening Shears / Pruning Scissors Handles in left pocket
  ctx.strokeStyle = '#DC2626'; // Red coated handles
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(80, 96, 10, 0, Math.PI * 2);
  ctx.arc(100, 96, 10, 0, Math.PI * 2);
  ctx.stroke();

  // Flower seeds packet in right pocket
  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(148, 92, 38, 48, 4) : ctx.fillRect(148, 92, 38, 48);
  ctx.fill();
  ctx.fillStyle = '#E11D48';
  ctx.beginPath();
  ctx.arc(167, 112, 6, 0, Math.PI * 2);
  ctx.fill();

  // 4. "FLORIST MEKAR ASRI" Badge on Chest
  ctx.fillStyle = '#FFFBEB';
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(78, 25, 100, 36, 6) : ctx.fillRect(78, 25, 100, 36);
  ctx.fill();
  ctx.strokeStyle = '#059669';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#065F46';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌸 FLORIST 🌸', 128, 48);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

// Generate Anindya's ecological researcher outfit texture
export function createAnindyaClothingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // 1. Base Researcher Field Vest (Sage Teal Green)
  ctx.fillStyle = '#0D9488'; // Vibrant teal/sage researcher vest
  ctx.fillRect(0, 0, 256, 256);

  // 2. White Silk Blouse Opening & Neck Ribbon
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.moveTo(85, 0);
  ctx.lineTo(171, 0);
  ctx.lineTo(145, 140);
  ctx.lineTo(111, 140);
  ctx.closePath();
  ctx.fill();

  // Emerald neck ribbon tie
  ctx.fillStyle = '#047857';
  ctx.beginPath();
  ctx.moveTo(128, 20);
  ctx.lineTo(118, 48);
  ctx.lineTo(128, 44);
  ctx.lineTo(138, 48);
  ctx.closePath();
  ctx.fill();
  // Gold brooch in center
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.arc(128, 20, 5, 0, Math.PI * 2);
  ctx.fill();

  // 3. Lapels of the Teal Vest
  ctx.fillStyle = '#0F766E';
  // Left lapel
  ctx.beginPath();
  ctx.moveTo(70, 0);
  ctx.lineTo(115, 140);
  ctx.lineTo(95, 142);
  ctx.lineTo(55, 0);
  ctx.closePath();
  ctx.fill();
  // Right lapel
  ctx.beginPath();
  ctx.moveTo(186, 0);
  ctx.lineTo(141, 140);
  ctx.lineTo(161, 142);
  ctx.lineTo(201, 0);
  ctx.closePath();
  ctx.fill();

  // 4. Utility Chest Pockets with Silver Pen
  ctx.fillStyle = '#115E59';
  // Left Pocket
  ctx.fillRect(24, 85, 48, 42);
  ctx.strokeStyle = '#FDE047';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(24, 85, 48, 42);
  // Pocket Flap
  ctx.fillStyle = '#0F766E';
  ctx.fillRect(22, 80, 52, 12);
  // Silver Research Pen
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(34, 70, 4, 25);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(34, 66, 4, 5);

  // Right Pocket
  ctx.fillStyle = '#115E59';
  ctx.fillRect(184, 85, 48, 42);
  ctx.strokeStyle = '#FDE047';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(184, 85, 48, 42);
  ctx.fillStyle = '#0F766E';
  ctx.fillRect(182, 80, 52, 12);

  // 5. Official ID Tag Badge: "ANINDYA" (Penguji Pengetahuan Alam)
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(186, 100, 44, 22);
  ctx.strokeStyle = '#047857';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(186, 100, 44, 22);
  ctx.fillStyle = '#065F46';
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ANINDYA', 208, 108);
  ctx.fillStyle = '#F59E0B';
  ctx.font = 'bold 7px sans-serif';
  ctx.fillText('PENGUJI', 208, 117);

  // 6. Leather Field Utility Belt at Waist
  ctx.fillStyle = '#78350F';
  ctx.fillRect(0, 215, 256, 41);
  ctx.fillStyle = '#92400E';
  ctx.fillRect(0, 218, 256, 6);
  // Silver buckle
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(116, 220, 24, 26);
  ctx.fillStyle = '#451A03';
  ctx.fillRect(122, 226, 12, 14);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

// Generate an authentic Indonesian Sarung texture
export function createSarungTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#064E3B';
  ctx.fillRect(0, 0, 128, 128);

  ctx.fillStyle = '#047857';
  for (let x = 0; x < 128; x += 16) ctx.fillRect(x, 0, 8, 128);
  for (let y = 0; y < 128; y += 16) ctx.fillRect(0, y, 128, 8);

  ctx.fillStyle = '#F59E0B';
  for (let x = 0; x < 128; x += 32) ctx.fillRect(x + 2, 0, 2, 128);
  for (let y = 0; y < 128; y += 32) ctx.fillRect(0, y + 2, 128, 2);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.4)';
  for (let x = 0; x < 128; x += 32) {
    for (let y = 0; y < 128; y += 32) {
      ctx.fillRect(x, y, 16, 16);
    }
  }

  // Tumpal panel
  ctx.fillStyle = '#022C22';
  ctx.fillRect(52, 0, 24, 128);
  ctx.fillStyle = '#FBBF24';
  ctx.fillRect(54, 0, 2, 128);
  ctx.fillRect(72, 0, 2, 128);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.needsUpdate = true;
  return texture;
}

// Generate White Baju Koko shirt texture with embroidery
export function createBajuKokoTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, 128, 128);

  ctx.fillStyle = '#F1F5F9';
  for (let y = 0; y < 128; y += 4) {
    ctx.fillRect(0, y, 128, 1);
  }

  // Placket & collar
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(44, 0, 40, 16);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(56, 16, 16, 112);
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(56, 16, 16, 112);

  // Gold embroidery dots
  ctx.fillStyle = '#D97706';
  for (let y = 24; y < 120; y += 16) {
    ctx.beginPath();
    ctx.arc(64, y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

// Generate Sal's detailed field work uniform texture
export function createSalClothingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // 1. Base Field Work Shirt (Emerald Green)
  ctx.fillStyle = '#047857';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle fabric vertical weave
  ctx.fillStyle = '#065F46';
  for (let x = 0; x < 256; x += 16) {
    ctx.fillRect(x, 0, 2, 256);
  }

  // 2. Collar & Inner Undershirt (Dark Charcoal V-Neck)
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.moveTo(96, 0);
  ctx.lineTo(160, 0);
  ctx.lineTo(128, 48);
  ctx.closePath();
  ctx.fill();

  // Collar lapels
  ctx.fillStyle = '#064E3B';
  // Left Lapel
  ctx.beginPath();
  ctx.moveTo(80, 0);
  ctx.lineTo(124, 52);
  ctx.lineTo(104, 56);
  ctx.lineTo(65, 0);
  ctx.closePath();
  ctx.fill();
  // Right Lapel
  ctx.beginPath();
  ctx.moveTo(176, 0);
  ctx.lineTo(132, 52);
  ctx.lineTo(152, 56);
  ctx.lineTo(191, 0);
  ctx.closePath();
  ctx.fill();

  // 3. Central Zipper / Placket
  ctx.fillStyle = '#064E3B';
  ctx.fillRect(122, 50, 12, 170);
  ctx.fillStyle = '#94A3B8';
  for (let z = 54; z < 215; z += 6) {
    ctx.fillRect(126, z, 4, 3);
  }
  // Silver Zipper Pull
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(124, 60, 8, 12);

  // 4. Dual Chest Flap Pockets
  ctx.fillStyle = '#065F46';
  // Left Pocket (Viewer's left)
  ctx.fillRect(26, 75, 48, 44);
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(26, 75, 48, 44);
  // Pocket Flap
  ctx.fillStyle = '#064E3B';
  ctx.fillRect(24, 70, 52, 14);
  // Snap button
  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.arc(50, 77, 3, 0, Math.PI * 2);
  ctx.fill();

  // Right Pocket (Viewer's right)
  ctx.fillStyle = '#065F46';
  ctx.fillRect(182, 75, 48, 44);
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(182, 75, 48, 44);
  // Pocket Flap
  ctx.fillStyle = '#064E3B';
  ctx.fillRect(180, 70, 52, 14);
  // Snap button
  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.arc(206, 77, 3, 0, Math.PI * 2);
  ctx.fill();

  // 5. Official Environmental Crest & ID Name Tag
  // Left: Dinas Shield Crest
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.moveTo(50, 92);
  ctx.lineTo(62, 98);
  ctx.lineTo(50, 112);
  ctx.lineTo(38, 98);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#047857';
  ctx.beginPath();
  ctx.arc(50, 101, 4, 0, Math.PI * 2);
  ctx.fill();

  // Right: Name Tag "SAL"
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(186, 92, 40, 18);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1;
  ctx.strokeRect(186, 92, 40, 18);
  ctx.fillStyle = '#FACC15';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SAL', 206, 101);

  // 6. High-Visibility Reflective Safety Striping
  // Upper lime-green band
  ctx.fillStyle = '#84CC16';
  ctx.fillRect(0, 136, 256, 22);
  // Inner silver reflective tape
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 142, 256, 10);

  // 7. Tactical Work Utility Belt at bottom
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(0, 220, 256, 36);
  // Belt loops
  ctx.fillStyle = '#064E3B';
  ctx.fillRect(40, 218, 10, 40);
  ctx.fillRect(100, 218, 10, 40);
  ctx.fillRect(150, 218, 10, 40);
  ctx.fillRect(210, 218, 10, 40);
  // Heavy-duty silver tactical buckle
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(114, 224, 28, 28);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(120, 230, 16, 16);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

// Generate Raim's casual denim jacket over graphic tee texture
export function createRaimClothingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Dark Denim Blue jacket background
  ctx.fillStyle = '#1D4ED8';
  ctx.fillRect(0, 0, 256, 256);

  // Inner White Graphic T-Shirt (V-Opening in the middle)
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.moveTo(85, 0);
  ctx.lineTo(171, 0);
  ctx.lineTo(155, 210);
  ctx.lineTo(101, 210);
  ctx.closePath();
  ctx.fill();

  // Graphic print on T-shirt (Retro cassette tape / music wave in turquoise & pink)
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(106, 75, 44, 28);
  ctx.fillStyle = '#F43F5E';
  ctx.fillRect(110, 80, 10, 18);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(136, 80, 10, 18);
  // Music notes
  ctx.fillStyle = '#334155';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('♫', 121, 95);

  // Denim Jacket Collar Lapels (Left & Right)
  ctx.fillStyle = '#1E40AF';
  // Left Lapel
  ctx.beginPath();
  ctx.moveTo(70, 0);
  ctx.lineTo(105, 110);
  ctx.lineTo(82, 115);
  ctx.lineTo(55, 0);
  ctx.closePath();
  ctx.fill();
  // Right Lapel
  ctx.beginPath();
  ctx.moveTo(186, 0);
  ctx.lineTo(151, 110);
  ctx.lineTo(174, 115);
  ctx.lineTo(201, 0);
  ctx.closePath();
  ctx.fill();

  // Denim stitched seams & chest pockets
  ctx.strokeStyle = '#FBBF24'; // Orange-gold classic denim stitching
  ctx.lineWidth = 2.5;

  // Left chest flap pocket
  ctx.fillStyle = '#1E40AF';
  ctx.fillRect(28, 90, 44, 38);
  ctx.strokeRect(28, 90, 44, 38);
  // Bronze button
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.arc(50, 96, 4, 0, Math.PI * 2);
  ctx.fill();

  // Right chest flap pocket
  ctx.fillRect(184, 90, 44, 38);
  ctx.strokeRect(184, 90, 44, 38);
  // Bronze button
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.arc(206, 96, 4, 0, Math.PI * 2);
  ctx.fill();

  // Bottom leather belt & silver buckle
  ctx.fillStyle = '#78350F';
  ctx.fillRect(0, 220, 256, 36);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(112, 224, 32, 28);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(118, 230, 20, 16);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

// Create an overhead 3D floating title for Raim
export function createRaimOverheadBadge(): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(12, 12, 360, 104, 16) : ctx.fillRect(12, 12, 360, 104);
  ctx.fill();

  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#38BDF8';
  ctx.font = 'bold 36px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🎸 RAIM 🎸', 192, 46);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Musisi Santai Saung', 192, 86);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  const spriteMat = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(1.85, 0.62, 1);
  sprite.position.y = 0.84;
  return sprite;
}

// Create an overhead 3D floating title for Hana (Florist Toko Bunga)
export function createHanaOverheadBadge(): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(6, 78, 59, 0.92)'; // deep emerald green
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(12, 12, 360, 104, 16) : ctx.fillRect(12, 12, 360, 104);
  ctx.fill();

  ctx.strokeStyle = '#F472B6'; // soft rose pink border
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#FBCFE8';
  ctx.font = 'bold 32px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🌸 MBAK HANA 🌸', 192, 46);

  ctx.fillStyle = '#A7F3D0';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Florist Toko Bunga Mekar Asri', 192, 86);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  const spriteMat = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(1.95, 0.65, 1);
  sprite.position.y = 0.82;
  return sprite;
}

// Create an overhead 3D floating title for Bas (Sahabat Mancing Modern)
export function createBasOverheadBadge(): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  // Modern dark translucent card
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(12, 12, 360, 104, 16) : ctx.fillRect(12, 12, 360, 104);
  ctx.fill();

  // Vibrant neon orange border
  ctx.strokeStyle = '#F97316';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Glowing inner line
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(18, 18, 348, 92, 12) : ctx.strokeRect(18, 18, 348, 92);
  ctx.stroke();

  // Name: BAS
  ctx.fillStyle = '#FB923C';
  ctx.font = '900 40px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🎣 BAS 🎣', 192, 48);

  // Subtitle: Sahabat Mancing Modern
  ctx.fillStyle = '#38BDF8';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Sahabat Mancing Modern', 192, 86);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  const spriteMat = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(1.85, 0.62, 1);
  sprite.position.y = 0.88;
  return sprite;
}

// Generate Bas's modern techwear urban angler outfit texture
export function createBasClothingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // 1. Dark charcoal/obsidian base techwear fabric
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, 256, 256);

  // Ripstop diamond/grid weave pattern
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 1;
  for (let i = 0; i < 256; i += 16) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }

  // 2. Vibrant Sunset Orange & Electric Cyan Chest Panels (Modern Techwear Style)
  ctx.fillStyle = '#EA580C';
  ctx.beginPath();
  ctx.moveTo(30, 40);
  ctx.lineTo(226, 40);
  ctx.lineTo(210, 160);
  ctx.lineTo(46, 160);
  ctx.closePath();
  ctx.fill();

  // Cyan geometric racing accent stripe
  ctx.fillStyle = '#06B6D4';
  ctx.fillRect(44, 76, 168, 6);

  // 3. Inner White Streetwear Performance Base Layer (V-neck opening)
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.moveTo(96, 0);
  ctx.lineTo(160, 0);
  ctx.lineTo(128, 52);
  ctx.closePath();
  ctx.fill();

  // 4. Heavy-duty Waterproof Front Central Zipper
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(123, 48, 10, 172);
  ctx.fillStyle = '#06B6D4'; // Cyan zipper teeth accent
  for (let z = 52; z < 215; z += 8) {
    ctx.fillRect(126, z, 4, 4);
  }
  // Metallic zipper pull
  ctx.fillStyle = '#F97316';
  ctx.fillRect(124, 60, 8, 14);

  // 5. Dual Tactical Angler Pockets
  // Left chest cargo pocket with "BAS" patch
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(24, 82, 52, 48);
  ctx.strokeStyle = '#F97316';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 82, 52, 48);
  ctx.fillStyle = '#334155';
  ctx.fillRect(22, 76, 56, 14);

  // Woven Patch: "BAS"
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(28, 96, 44, 24);
  ctx.fillStyle = '#38BDF8';
  ctx.font = '900 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BAS', 50, 108);

  // Right chest cargo pocket with waterproof zip & "PRO ANGLER" badge
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(180, 82, 52, 48);
  ctx.strokeStyle = '#06B6D4';
  ctx.lineWidth = 2;
  ctx.strokeRect(180, 82, 52, 48);
  ctx.fillStyle = '#334155';
  ctx.fillRect(178, 76, 56, 14);

  // Badge: "ANGLER"
  ctx.fillStyle = '#F97316';
  ctx.fillRect(184, 96, 44, 20);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 8px sans-serif';
  ctx.fillText('ANGLER', 206, 106);

  // 6. Reflective 3M Hi-Vis Safety Chevron Stripes
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(20, 168, 216, 10);
  ctx.fillStyle = '#FACC15';
  for (let sx = 30; sx < 220; sx += 24) {
    ctx.fillRect(sx, 168, 12, 10);
  }

  // 7. Tactical Webbing Belt with Heavy Matte Buckle
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(0, 220, 256, 36);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(112, 222, 32, 32);
  ctx.fillStyle = '#F97316';
  ctx.fillRect(116, 226, 24, 24);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(122, 232, 12, 12);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

// Create a detailed 3D Acoustic Guitar
export function createAcousticGuitar(): THREE.Group {
  const guitar = new THREE.Group();

  // 1. Guitar Body (Dual-lobed acoustic shape)
  const bodyWoodMat = new THREE.MeshStandardMaterial({
    color: 0xD97706, // Rich amber honey spruce top
    roughness: 0.5,
  });
  const sideWoodMat = new THREE.MeshStandardMaterial({
    color: 0x78350F, // Dark mahogany back and sides
    roughness: 0.6,
  });

  // Lower bout (larger bottom body)
  const lowerBout = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 16), bodyWoodMat);
  lowerBout.rotation.x = Math.PI / 2;
  lowerBout.position.set(0, -0.15, 0);
  lowerBout.scale.set(1.0, 1.0, 0.75);

  // Upper bout (smaller top body)
  const upperBout = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.11, 16), bodyWoodMat);
  upperBout.rotation.x = Math.PI / 2;
  upperBout.position.set(0, 0.18, 0);
  upperBout.scale.set(0.95, 0.95, 0.75);

  // Waist block connector
  const waist = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.1), sideWoodMat);
  waist.position.set(0, 0.02, 0);

  guitar.add(lowerBout, upperBout, waist);

  // Soundhole (circular dark hole on soundboard)
  const soundhole = new THREE.Mesh(
    new THREE.CircleGeometry(0.08, 16),
    new THREE.MeshBasicMaterial({ color: 0x1E1B18 })
  );
  soundhole.position.set(0, 0.12, 0.065);
  guitar.add(soundhole);

  // Soundhole Rosette Ring (Gold trim)
  const rosette = new THREE.Mesh(
    new THREE.RingGeometry(0.085, 0.105, 16),
    new THREE.MeshStandardMaterial({ color: 0xFDE047, roughness: 0.3 })
  );
  rosette.position.set(0, 0.12, 0.066);
  guitar.add(rosette);

  // Teardrop Pickguard
  const pickguard = new THREE.Mesh(
    new THREE.CircleGeometry(0.075, 12),
    new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.2 })
  );
  pickguard.position.set(0.075, 0.06, 0.066);
  guitar.add(pickguard);

  // Bridge (Rosewood rectangle)
  const bridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.045, 0.025),
    new THREE.MeshStandardMaterial({ color: 0x27170B, roughness: 0.7 })
  );
  bridge.position.set(0, -0.16, 0.07);
  // White saddle
  const saddle = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.012, 0.012),
    new THREE.MeshStandardMaterial({ color: 0xFFFFFF })
  );
  saddle.position.set(0, -0.16, 0.085);
  guitar.add(bridge, saddle);

  // 2. Guitar Neck & Fretboard
  const neckMat = new THREE.MeshStandardMaterial({ color: 0x92400E, roughness: 0.7 });
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.62, 0.045), neckMat);
  neck.position.set(0, 0.52, 0.01);

  // Dark Rosewood Fretboard with silver fret lines
  const fretboardMat = new THREE.MeshStandardMaterial({ color: 0x1E1B18, roughness: 0.5 });
  const fretboard = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.61, 0.018), fretboardMat);
  fretboard.position.set(0, 0.52, 0.038);
  guitar.add(neck, fretboard);

  // 3. Headstock & Tuning Pegs
  const headstock = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.2, 0.035),
    new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.6 })
  );
  headstock.position.set(0, 0.88, -0.01);
  guitar.add(headstock);

  // Silver tuning pegs (3 left, 3 right)
  const pegMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.8, roughness: 0.2 });
  for (const py of [0.82, 0.88, 0.94]) {
    const pegL = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 6), pegMat);
    pegL.rotation.z = Math.PI / 2;
    pegL.position.set(-0.07, py, -0.01);
    const pegR = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 6), pegMat);
    pegR.rotation.z = Math.PI / 2;
    pegR.position.set(0.07, py, -0.01);
    guitar.add(pegL, pegR);
  }

  // 4. Strings (6 acoustic nylon/steel lines)
  const stringMat = new THREE.MeshBasicMaterial({ color: 0xF8FAFC });
  for (let s = -0.022; s <= 0.022; s += 0.009) {
    const str = new THREE.Mesh(new THREE.BoxGeometry(0.0025, 1.02, 0.0025), stringMat);
    str.position.set(s, 0.35, 0.074);
    guitar.add(str);
  }

  guitar.scale.set(0.9, 0.9, 0.9);
  return guitar;
}

export interface CharacterModel {
  root: THREE.Group;
  torso: THREE.Mesh;
  head: THREE.Mesh;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  toolHolder: THREE.Group;
  updateAnimation: (
    time: number,
    isMoving: boolean,
    speedMultiplier?: number,
    isFishing?: boolean,
    isCleaning?: boolean,
    isJumping?: boolean,
    wudhuStep?: number
  ) => void;
  setHeldTool: (toolType: 'none' | 'scoop' | 'net' | 'rod' | 'clipboard' | 'quran' | 'ladle', rodColor?: string) => void;
  setWearingSarung: (wearing: boolean) => void;
  isWearingSarung: boolean;
}

export type WargaOutfitStyle =
  | 'kebun_flanel'
  | 'batik_gamis'
  | 'jaket_karang_taruna'
  | 'cardigan_floral'
  | 'baju_koko_sarung'
  | 'kaos_komunitas';

export interface WargaVariantConfig {
  name?: string;
  role?: string;
  skinColor?: number;
  torsoColor?: number;
  pantsColor?: number;
  sleeveColor?: number;
  headStyle?: 'caping' | 'peci' | 'hijab' | 'hair_short' | 'hair_bob' | 'cap';
  outfitStyle?: WargaOutfitStyle;
  hatColor?: number;
  hairColor?: number;
  carryItem?: 'basket' | 'bag' | 'none';
}

function hexNumToCss(hex: number): string {
  return '#' + hex.toString(16).padStart(6, '0');
}

function createWargaOutfitTextures(
  style: WargaOutfitStyle,
  baseColorNum: number
): { frontTex: THREE.CanvasTexture; backTex: THREE.CanvasTexture; sideColor: number; sarungTex?: THREE.CanvasTexture } {
  const mkCanvas = () => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    return c;
  };
  const frontCanvas = mkCanvas();
  const backCanvas = mkCanvas();
  const fCtx = frontCanvas.getContext('2d')!;
  const bCtx = backCanvas.getContext('2d')!;
  const baseCss = hexNumToCss(baseColorNum);
  let sideColor = baseColorNum;
  let sarungTex: THREE.CanvasTexture | undefined;

  if (style === 'kebun_flanel') {
    sideColor = 0x3F6212;
    const drawPlaid = (ctx: CanvasRenderingContext2D) => {
      ctx.fillStyle = '#4D7C0F';
      ctx.fillRect(0, 0, 256, 256);
      // Horizontal & vertical flannel stripes
      for (let i = 0; i < 256; i += 32) {
        ctx.fillStyle = 'rgba(254, 243, 199, 0.20)';
        ctx.fillRect(i, 0, 10, 256);
        ctx.fillRect(0, i, 256, 10);
        ctx.fillStyle = 'rgba(28, 25, 23, 0.24)';
        ctx.fillRect(i + 16, 0, 5, 256);
        ctx.fillRect(0, i + 16, 256, 5);
      }
      ctx.fillStyle = 'rgba(217, 119, 6, 0.22)';
      for (let i = 8; i < 256; i += 64) {
        ctx.fillRect(i, 0, 3, 256);
        ctx.fillRect(0, i, 256, 3);
      }
    };
    drawPlaid(fCtx);
    drawPlaid(bCtx);

    // Khaki Farmer Work Apron on front
    fCtx.fillStyle = '#D97706';
    fCtx.fillRect(54, 62, 148, 178);
    fCtx.fillStyle = '#B45309';
    fCtx.fillRect(62, 0, 18, 66);
    fCtx.fillRect(176, 0, 18, 66);
    fCtx.strokeStyle = '#FEF3C7';
    fCtx.lineWidth = 2;
    fCtx.strokeRect(58, 66, 140, 168);
    // Front chest pocket on apron
    fCtx.fillStyle = '#92400E';
    fCtx.fillRect(88, 92, 80, 52);
    fCtx.strokeRect(88, 92, 80, 52);
    // Collar + button placket peeking above apron
    fCtx.fillStyle = '#ECFCCB';
    fCtx.beginPath();
    fCtx.moveTo(92, 0);
    fCtx.lineTo(128, 34);
    fCtx.lineTo(164, 0);
    fCtx.closePath();
    fCtx.fill();

    // Apron cross-tie straps on back
    bCtx.fillStyle = '#B45309';
    bCtx.fillRect(64, 0, 18, 175);
    bCtx.fillRect(174, 0, 18, 175);
    bCtx.fillRect(36, 164, 184, 16);
  } else if (style === 'batik_gamis') {
    sideColor = 0x047857;
    const drawBatikBase = (ctx: CanvasRenderingContext2D) => {
      ctx.fillStyle = '#059669';
      ctx.fillRect(0, 0, 256, 256);
      // Subtle Kawung Batik medallions
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.30)';
      ctx.fillStyle = 'rgba(254, 240, 138, 0.14)';
      ctx.lineWidth = 1.5;
      for (let gx = 16; gx < 256; gx += 32) {
        for (let gy = 16; gy < 256; gy += 32) {
          ctx.beginPath();
          ctx.ellipse(gx, gy - 6, 4, 7, 0, 0, Math.PI * 2);
          ctx.ellipse(gx, gy + 6, 4, 7, 0, 0, Math.PI * 2);
          ctx.ellipse(gx - 6, gy, 7, 4, 0, 0, Math.PI * 2);
          ctx.ellipse(gx + 6, gy, 7, 4, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
      // Decorative gold-cream batik border at lower hem
      ctx.fillStyle = '#064E3B';
      ctx.fillRect(0, 206, 256, 50);
      ctx.fillStyle = '#FCD34D';
      ctx.fillRect(0, 204, 256, 4);
      ctx.fillRect(0, 244, 256, 4);
      for (let dx = 12; dx < 256; dx += 24) {
        ctx.beginPath();
        ctx.moveTo(dx, 212);
        ctx.lineTo(dx + 8, 226);
        ctx.lineTo(dx, 238);
        ctx.lineTo(dx - 8, 226);
        ctx.closePath();
        ctx.fill();
      }
    };
    drawBatikBase(fCtx);
    drawBatikBase(bCtx);

    // Center embroidered Kebaya / Tunic gold panel on front
    fCtx.fillStyle = '#064E3B';
    fCtx.fillRect(104, 0, 48, 210);
    fCtx.strokeStyle = '#FBBF24';
    fCtx.lineWidth = 2;
    fCtx.strokeRect(106, 2, 44, 206);
    for (let y = 26; y < 190; y += 26) {
      fCtx.fillStyle = '#FDE047';
      fCtx.beginPath();
      fCtx.arc(128, y, 5, 0, Math.PI * 2);
      fCtx.fill();
    }
  } else if (style === 'jaket_karang_taruna') {
    sideColor = 0x1D4ED8;
    const drawSportBack = (ctx: CanvasRenderingContext2D) => {
      ctx.fillStyle = '#1D4ED8';
      ctx.fillRect(0, 0, 256, 256);
      // White shoulder yoke & bold cyan diagonal slash
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, 256, 62);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(0, 62, 256, 10);
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(0, 72, 256, 5);
      // Ribbed athletic hem
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 226, 256, 30);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(0, 236, 256, 6);
    };
    drawSportBack(fCtx);
    drawSportBack(bCtx);

    // Back text emblem
    bCtx.fillStyle = '#F8FAFC';
    bCtx.font = 'bold 20px sans-serif';
    bCtx.textAlign = 'center';
    bCtx.fillText('KARANG TARUNA', 128, 128);
    bCtx.fillStyle = '#38BDF8';
    bCtx.font = 'bold 15px sans-serif';
    bCtx.fillText('DESA SUKAMAJU', 128, 152);

    // Front inner tee V-neck + center zipper + side pockets
    fCtx.fillStyle = '#F8FAFC';
    fCtx.beginPath();
    fCtx.moveTo(96, 0);
    fCtx.lineTo(160, 0);
    fCtx.lineTo(128, 52);
    fCtx.closePath();
    fCtx.fill();
    fCtx.fillStyle = '#0F172A';
    fCtx.fillRect(123, 46, 10, 182);
    fCtx.fillStyle = '#E2E8F0';
    for (let z = 54; z < 220; z += 7) fCtx.fillRect(126, z, 4, 3);
    // Chest badge patch
    fCtx.fillStyle = '#FACC15';
    fCtx.beginPath();
    fCtx.arc(182, 106, 16, 0, Math.PI * 2);
    fCtx.fill();
    fCtx.fillStyle = '#0F172A';
    fCtx.font = 'bold 13px sans-serif';
    fCtx.textAlign = 'center';
    fCtx.fillText('KT', 182, 111);
  } else if (style === 'cardigan_floral') {
    sideColor = 0xDB2777;
    const drawKnit = (ctx: CanvasRenderingContext2D) => {
      ctx.fillStyle = '#EC4899';
      ctx.fillRect(0, 0, 256, 256);
      // Soft vertical knit rib lines
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      for (let x = 0; x < 256; x += 14) {
        ctx.fillRect(x, 0, 3, 256);
      }
      ctx.fillStyle = 'rgba(131, 24, 67, 0.18)';
      for (let x = 7; x < 256; x += 14) {
        ctx.fillRect(x, 0, 2, 256);
      }
      // Ribbed bottom hem
      ctx.fillStyle = '#BE185D';
      ctx.fillRect(0, 224, 256, 32);
    };
    drawKnit(fCtx);
    drawKnit(bCtx);

    // Cream inner knit blouse opening
    fCtx.fillStyle = '#FFF1F2';
    fCtx.beginPath();
    fCtx.moveTo(88, 0);
    fCtx.lineTo(168, 0);
    fCtx.lineTo(148, 224);
    fCtx.lineTo(108, 224);
    fCtx.closePath();
    fCtx.fill();
    // Pearl buttons along cardigan edge
    fCtx.fillStyle = '#FFFFFF';
    for (let y = 55; y < 210; y += 36) {
      fCtx.beginPath();
      fCtx.arc(98, y, 5, 0, Math.PI * 2);
      fCtx.fill();
    }
    // Embroidered daisies on right pocket & left shoulder
    const drawDaisy = (ctx: CanvasRenderingContext2D, cx: number, cy: number) => {
      ctx.fillStyle = '#FFFFFF';
      for (let p = 0; p < 5; p++) {
        const a = (p * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    };
    drawDaisy(fCtx, 54, 152);
    drawDaisy(fCtx, 198, 92);
    drawDaisy(bCtx, 128, 74);
  } else if (style === 'baju_koko_sarung') {
    sideColor = 0xE2E8F0;
    const drawKokoFabric = (ctx: CanvasRenderingContext2D) => {
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(0, 0, 256, 256);
      // Subtle jacquard linen weave
      ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
      for (let y = 0; y < 256; y += 8) ctx.fillRect(0, y, 256, 1);
      // Lower slate-gold border trim
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(0, 232, 256, 8);
      ctx.fillStyle = '#D97706';
      ctx.fillRect(0, 228, 256, 4);
    };
    drawKokoFabric(fCtx);
    drawKokoFabric(bCtx);

    // Traditional Baju Koko embroidered chest panel
    fCtx.fillStyle = '#1E293B';
    fCtx.fillRect(88, 0, 80, 148);
    fCtx.strokeStyle = '#F59E0B';
    fCtx.lineWidth = 2.5;
    fCtx.strokeRect(92, 4, 72, 140);
    // Gold geometric embroidery diamonds down center placket
    fCtx.fillStyle = '#FCD34D';
    for (let y = 24; y < 136; y += 22) {
      fCtx.beginPath();
      fCtx.moveTo(128, y - 7);
      fCtx.lineTo(136, y);
      fCtx.lineTo(128, y + 7);
      fCtx.lineTo(120, y);
      fCtx.closePath();
      fCtx.fill();
    }
    // Small embroidered chest pocket
    fCtx.strokeStyle = '#334155';
    fCtx.lineWidth = 2;
    fCtx.strokeRect(182, 86, 42, 48);
    fCtx.fillStyle = '#F59E0B';
    fCtx.fillRect(182, 86, 42, 6);

    // Woven plaid Sarung texture for Pak Herman's waist & legs
    const sCanvas = mkCanvas();
    const sCtx = sCanvas.getContext('2d')!;
    sCtx.fillStyle = '#0F766E';
    sCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 256; i += 32) {
      sCtx.fillStyle = 'rgba(15, 23, 42, 0.45)';
      sCtx.fillRect(i, 0, 12, 256);
      sCtx.fillRect(0, i, 256, 12);
      sCtx.fillStyle = 'rgba(251, 191, 36, 0.45)';
      sCtx.fillRect(i + 18, 0, 4, 256);
      sCtx.fillRect(0, i + 18, 256, 4);
    }
    sarungTex = new THREE.CanvasTexture(sCanvas);
    sarungTex.colorSpace = THREE.SRGBColorSpace;
    sarungTex.needsUpdate = true;
  } else {
    // 'kaos_komunitas' (Dek Adi)
    sideColor = 0xEA580C;
    const drawTeeBase = (ctx: CanvasRenderingContext2D) => {
      ctx.fillStyle = '#F97316';
      ctx.fillRect(0, 0, 256, 256);
      // Contrast navy ringer neck & bottom stripe
      ctx.fillStyle = '#1E3A8A';
      ctx.fillRect(0, 212, 256, 22);
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(0, 206, 256, 6);
    };
    drawTeeBase(fCtx);
    drawTeeBase(bCtx);

    // Navy collar trim + Nature graphic badge on front
    fCtx.fillStyle = '#1E3A8A';
    fCtx.beginPath();
    fCtx.arc(128, 0, 44, 0, Math.PI);
    fCtx.fill();
    fCtx.fillStyle = '#FFF7ED';
    fCtx.beginPath();
    fCtx.arc(128, 108, 42, 0, Math.PI * 2);
    fCtx.fill();
    fCtx.fillStyle = '#10B981';
    fCtx.beginPath();
    fCtx.arc(128, 102, 20, 0, Math.PI * 2);
    fCtx.fill();
    fCtx.fillStyle = '#0284C7';
    fCtx.fillRect(96, 114, 64, 14);
    fCtx.fillStyle = '#1E3A8A';
    fCtx.font = 'bold 13px sans-serif';
    fCtx.textAlign = 'center';
    fCtx.fillText('ALAMKU', 128, 141);

    // Striped sporty number "07" on back
    bCtx.fillStyle = '#FFF7ED';
    bCtx.font = '900 58px sans-serif';
    bCtx.textAlign = 'center';
    bCtx.fillText('07', 128, 128);
  }

  // Fallback fill check (unused unless custom)
  if (!baseCss) {
    sideColor = baseColorNum;
  }

  const frontTex = new THREE.CanvasTexture(frontCanvas);
  frontTex.colorSpace = THREE.SRGBColorSpace;
  frontTex.needsUpdate = true;

  const backTex = new THREE.CanvasTexture(backCanvas);
  backTex.colorSpace = THREE.SRGBColorSpace;
  backTex.needsUpdate = true;

  return { frontTex, backTex, sideColor, sarungTex };
}

export interface WargaVariantConfig {
  name?: string;
  role?: string;
  skinColor?: number;
  torsoColor?: number;
  pantsColor?: number;
  sleeveColor?: number;
  headStyle?: 'caping' | 'peci' | 'hijab' | 'hair_short' | 'hair_bob' | 'cap';
  outfitStyle?: WargaOutfitStyle;
  hatColor?: number;
  hairColor?: number;
  carryItem?: 'basket' | 'bag' | 'none';
}

function createWargaOverheadBadge(name: string, role: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 340;
  canvas.height = 104;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.80)';
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(12, 12, 316, 80, 14) : ctx.fillRect(12, 12, 316, 80);
  ctx.fill();

  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#F8FAFC';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name, 170, 39);

  ctx.fillStyle = '#93C5FD';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText(role, 170, 71);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  const spriteMat = new THREE.SpriteMaterial({ map: texture, transparent: true, opacity: 0.92 });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(1.55, 0.48, 1);
  sprite.position.y = 0.86;
  return sprite;
}

// --- SCULPTED ANATOMICAL CHARACTER GEOMETRY & SMOOTH KINEMATICS HELPERS ---
const _charGeoCache = new Map<string, THREE.BufferGeometry>();

function dampVal(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

function getSculptedHeadGeo(): THREE.BufferGeometry {
  const key = 'sculpted_head_v3';
  const cached = _charGeoCache.get(key);
  if (cached) return cached;

  const w = 0.305;
  const h = 0.365;
  const d = 0.325;
  const hw = w * 0.5;
  const hh = h * 0.5;
  const hd = d * 0.5;

  const geo = new THREE.BoxGeometry(w, h, d, 16, 16, 16);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    const nx = x / hw;
    const ny = y / hh;
    const nz = z / hd;
    const r = Math.max(0.0001, Math.hypot(nx, ny, nz));

    // High-blend superellipsoid cranium rounding so upper-temple corners never poke through hair
    const sx = nx / r;
    const sy = ny / r;
    const sz = nz / r;
    const blend = 0.95;

    let bx = (nx * (1 - blend) + sx * blend) * hw;
    let by = (ny * (1 - blend) + sy * blend) * hh;
    let bz = (nz * (1 - blend) + sz * blend) * hd;

    // Gentle anatomical jaw & chin taper only on lower third (keeps eyes/cheeks crisp)
    if (ny < -0.25) {
      const jawT = Math.pow(THREE.MathUtils.clamp((-ny - 0.25) / 0.75, 0, 1), 1.25);
      bx *= 1 - jawT * 0.19;
      if (nz < 0) {
        bz *= 1 - jawT * 0.18; // tuck occiput smoothly toward neck
      } else {
        bz += jawT * (1 - Math.abs(nx) * 0.65) * 0.006;
      }
    } else if (ny > 0.35) {
      // Smooth rounded upper cranium dome
      const topT = THREE.MathUtils.clamp((ny - 0.35) / 0.65, 0, 1);
      bx *= 1 - Math.pow(topT, 1.8) * 0.05;
    }

    pos.setXYZ(i, bx, by, bz);
  }
  geo.computeVertexNormals();
  _charGeoCache.set(key, geo);
  return geo;
}

type HairCapStyle = 'comma' | 'spiky' | 'short' | 'parted' | 'under_hat';

function getSculptedHairCapGeo(style: HairCapStyle): THREE.BufferGeometry {
  const key = `sculpted_hair_cap_${style}_v2`;
  const cached = _charGeoCache.get(key);
  if (cached) return cached;

  // Parametric crown-to-hairline mapping on upper hemisphere: zero folded rings and generous skin clearance over 0.1525 x 0.1825 x 0.1625 head
  const rx = 0.172;
  const ry = 0.199;
  const rz = 0.183;

  const geo = new THREE.SphereGeometry(1, 40, 22, 0, Math.PI * 2, 0, Math.PI * 0.5);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    const t = THREE.MathUtils.clamp(Math.acos(THREE.MathUtils.clamp(uy, 0, 1)) / (Math.PI * 0.5), 0, 1);
    const phi = Math.atan2(ux, uz); // 0 = front (+Z), +-PI/2 = sides, +-PI = back (-Z)
    const absPhi = Math.abs(phi);

    // Polar angle from crown (+Y) to hairline around forehead (high above brows), ears, and nape
    let frontTheta = 0.35 * Math.PI;
    if (style === 'comma') {
      const partLift = Math.exp(-Math.pow((phi - 0.28) * 2.6, 2)) * 0.055 * Math.PI;
      frontTheta = 0.36 * Math.PI - partLift;
    } else if (style === 'spiky') {
      frontTheta = 0.35 * Math.PI + Math.sin(phi * 9) * 0.022 * Math.PI;
    } else if (style === 'parted') {
      const centerPartLift = Math.exp(-Math.pow(phi * 3.2, 2)) * 0.042 * Math.PI;
      frontTheta = 0.34 * Math.PI - centerPartLift;
    } else if (style === 'under_hat') {
      frontTheta = 0.31 * Math.PI;
    } else {
      frontTheta = 0.35 * Math.PI;
    }

    const sideTheta = style === 'under_hat' ? 0.38 * Math.PI : 0.46 * Math.PI;
    const backTheta = style === 'under_hat' ? 0.66 * Math.PI : 0.74 * Math.PI;

    let thetaMax: number;
    if (absPhi < 1.35) {
      const k = THREE.MathUtils.smoothstep(absPhi, 0.45, 1.35);
      thetaMax = THREE.MathUtils.lerp(frontTheta, sideTheta, k);
    } else {
      const k = THREE.MathUtils.smoothstep(absPhi, 1.35, 2.35);
      thetaMax = THREE.MathUtils.lerp(sideTheta, backTheta, k);
    }

    // Subtle slim sideburn accent just ahead of the ears without approaching cheeks/eyes
    if (style !== 'under_hat' && absPhi > 1.05 && absPhi < 1.48) {
      const sb = Math.exp(-Math.pow((absPhi - 1.24) / 0.14, 2));
      thetaMax += sb * 0.06 * Math.PI;
    }

    const theta = t * thetaMax;
    const sinT = Math.sin(theta);
    const sx = sinT * Math.sin(phi);
    const sy = Math.cos(theta);
    const sz = sinT * Math.cos(phi);

    // Crown volume loft + subtle strand fluting mid-band (never dipping inward at rim)
    const crownBias = Math.max(0, 1 - t * 1.15);
    const vol =
      style === 'under_hat'
        ? 1.0
        : 1.0 + crownBias * (style === 'comma' ? 0.065 : style === 'spiky' ? 0.075 : 0.035);
    const edgeFade = Math.sin(t * Math.PI);
    const strandWave =
      style === 'under_hat'
        ? 0
        : (Math.cos(phi * 12) * 0.014 + 0.008) * edgeFade;

    const outX = sx * rx * (vol + strandWave);
    const outY = sy * ry * (vol + strandWave * 0.4);
    const outZ = sz * rz * (vol + strandWave);

    pos.setXYZ(i, outX, outY, outZ);
  }

  geo.computeVertexNormals();
  _charGeoCache.set(key, geo);
  return geo;
}

function getSculptedBangsGeo(style: 'comma' | 'curtain' | 'side_sweep' | 'spiky'): THREE.BufferGeometry {
  const key = `sculpted_bangs_${style}_v2`;
  const cached = _charGeoCache.get(key);
  if (cached) return cached;

  // High forehead bangs sitting strictly above eyebrow line (theta in 0.12*PI .. 0.31*PI) and outside cranium
  const geo = new THREE.SphereGeometry(1, 24, 10, Math.PI * 0.25, Math.PI * 0.50, Math.PI * 0.12, Math.PI * 0.19);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    const az = Math.atan2(ux, uz);
    const topV = THREE.MathUtils.clamp((uy - 0.56) / 0.38, 0, 1);

    let drop = 0;
    let thickness = 1.045;
    if (style === 'comma') {
      const leftSweep = Math.exp(-Math.pow((az + 0.42) * 2.5, 2));
      const rightSweep = Math.exp(-Math.pow((az - 0.55) * 2.8, 2));
      drop = (leftSweep * 0.022 + rightSweep * 0.014) * (1 - topV);
      thickness = 1.045 + leftSweep * 0.022 * (1 - topV);
    } else if (style === 'curtain') {
      const centerOpen = Math.exp(-Math.pow(az * 4.2, 2));
      drop = (1 - centerOpen) * 0.018 * (1 - topV);
      thickness = 1.045 - centerOpen * 0.010;
    } else if (style === 'spiky') {
      const spike = Math.max(0, Math.sin(az * 10 + 0.5));
      drop = spike * 0.022 * (1 - topV);
      thickness = 1.045 + spike * 0.020 * (1 - topV);
    } else {
      const sideBias = Math.exp(-Math.pow((az - 0.18) * 2.2, 2));
      drop = sideBias * 0.018 * (1 - topV);
    }

    pos.setXYZ(
      i,
      ux * 0.174 * thickness,
      uy * 0.201 - drop + 0.018,
      uz * 0.186 * thickness
    );
  }

  geo.computeVertexNormals();
  _charGeoCache.set(key, geo);
  return geo;
}

type LongHairLength = 'bob' | 'shoulder' | 'mid' | 'long' | 'ghost';

function getSculptedLongHairGeo(length: LongHairLength): THREE.BufferGeometry {
  const key = `sculpted_long_hair_${length}_v2`;
  const cached = _charGeoCache.get(key);
  if (cached) return cached;

  const height =
    length === 'bob'
      ? 0.28
      : length === 'shoulder'
      ? 0.38
      : length === 'mid'
      ? 0.46
      : length === 'long'
      ? 0.54
      : 0.84;

  // Spans strictly behind the ears (theta 0.60*PI .. 1.40*PI around -Z back) so sides never cross front face
  const geo = new THREE.CylinderGeometry(0.172, 0.188, height, 32, 14, true, Math.PI * 0.60, Math.PI * 0.80);
  const pos = geo.attributes.position;
  const halfH = height * 0.5;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    let y = pos.getY(i);
    const z = pos.getZ(i);

    const v = THREE.MathUtils.clamp((y + halfH) / height, 0, 1); // 0 = bottom tips, 1 = top tucked into hair cap
    const theta = Math.atan2(x, z); // +-PI = center back

    const topTuck = Math.pow(v, 2.2) * 0.018;
    const tipCurl = Math.pow(Math.max(0, 1 - v), 2.0) * (length === 'bob' ? 0.12 : 0.06);
    const midFlare = Math.sin(v * Math.PI) * (length === 'bob' ? 0.055 : 0.075);
    const radiusScale = 1 - topTuck - tipCurl + midFlare;

    const strandRipple = Math.cos(theta * 10) * 0.005 * (1 - v);
    if (v < 0.18) {
      y += Math.abs(Math.sin(theta * 5)) * 0.016 * (1 - v / 0.18);
    }

    pos.setXYZ(i, x * radiusScale + strandRipple, y, z * (radiusScale * 1.04) - 0.018);
  }

  geo.computeVertexNormals();
  _charGeoCache.set(key, geo);
  return geo;
}

function getSculptedHijabHoodGeo(): THREE.BufferGeometry {
  const key = 'sculpted_hijab_hood_v2';
  const cached = _charGeoCache.get(key);
  if (cached) return cached;

  // True open-oval-aperture hijab hood around +Z so zero polygons ever cross eyes, nose, or cheeks
  const geo = new THREE.SphereGeometry(1, 36, 22, 0, Math.PI * 2, 0, Math.PI);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    const alpha = Math.acos(THREE.MathUtils.clamp(uz, -1, 1)); // 0 = front +Z pole, PI = rear -Z pole
    const t = alpha / Math.PI;
    const rXY = Math.hypot(ux, uy);
    const cosU = rXY > 1e-5 ? ux / rXY : 1;
    const sinU = rXY > 1e-5 ? uy / rXY : 0;

    // Clean oval face window (0.58 rad half-width, 0.66 rad half-height) completely clear of cheeks & nose
    const aMin = 1 / Math.hypot(cosU / 0.58, sinU / 0.66);
    const mappedAlpha = THREE.MathUtils.lerp(aMin, Math.PI, t);
    const sinA = Math.sin(mappedAlpha);

    let sx = sinA * cosU * 0.178;
    let sy = (sinA * sinU - 0.025 * (1 - t)) * 0.204;
    let sz = Math.cos(mappedAlpha) * 0.188 - 0.008;

    // Soft rear hair bun volume & gentle under-chin drape
    if (sz < -0.09 && sy > -0.05 && sy < 0.09) {
      sz -= 0.020 * Math.cos(sx * 7.5);
    }
    if (sy < -0.10 && sz > 0) {
      sy -= 0.012 * (1 - Math.min(1, Math.abs(sx) / 0.12));
    }

    pos.setXYZ(i, sx, sy, sz);
  }

  geo.computeVertexNormals();
  _charGeoCache.set(key, geo);
  return geo;
}

function getSculptedTorsoGeo(slim: boolean): THREE.BufferGeometry {
  const key = slim ? 'sculpted_torso_slim_v1' : 'sculpted_torso_std_v1';
  const cached = _charGeoCache.get(key);
  if (cached) return cached;

  const w = slim ? 0.50 : 0.56;
  const h = 0.62;
  const d = slim ? 0.27 : 0.30;
  const hw = w * 0.5;
  const hh = h * 0.5;
  const hd = d * 0.5;

  const geo = new THREE.BoxGeometry(w, h, d, 12, 14, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    const nx = x / hw;
    const ny = y / hh;
    const nz = z / hd;

    // Round horizontal cross-section (ribcage & back contour)
    const hr = Math.max(0.0001, Math.hypot(nx, nz));
    const rx = nx / hr;
    const rz = nz / hr;
    const crossBlend = 0.54;
    let sx = nx * (1 - crossBlend) + rx * crossBlend;
    let sz = nz * (1 - crossBlend) + rz * crossBlend;

    // Anatomical V-taper / waist & hip curve
    let widthScale = 1.0;
    let depthScale = 1.0;
    if (ny > 0.15) {
      widthScale = slim ? 0.96 : 1.03;
      depthScale = 1.0;
    } else if (ny > -0.65) {
      const waistBell = Math.sin(((ny + 0.65) / 0.80) * Math.PI);
      widthScale = (slim ? 0.94 : 0.98) - waistBell * (slim ? 0.19 : 0.14);
      depthScale = 1.0 - waistBell * 0.11;
    } else {
      widthScale = slim ? 0.96 : 0.90;
      depthScale = 0.94;
    }

    // Subtle chest curve on front
    if (nz > 0.1 && ny > -0.1 && ny < 0.6) {
      const chestCurve = Math.sin(((ny + 0.1) / 0.7) * Math.PI) * (1 - Math.abs(nx) * 0.4);
      sz += chestCurve * (slim ? 0.14 : 0.08);
    }

    // Natural sloped shoulders at top edge
    let outY = y;
    if (ny > 0.60) {
      const topT = (ny - 0.60) / 0.40;
      outY -= Math.pow(Math.abs(nx), 1.7) * topT * 0.055;
      sz *= 1 - topT * 0.08;
    }

    pos.setXYZ(i, sx * hw * widthScale, outY, sz * hd * depthScale);
  }
  geo.computeVertexNormals();
  _charGeoCache.set(key, geo);
  return geo;
}

function getLimbSegmentGeo(radiusTop: number, radiusBottom: number, length: number): THREE.BufferGeometry {
  const key = `limb_${radiusTop}_${radiusBottom}_${length}`;
  const cached = _charGeoCache.get(key);
  if (cached) return cached;

  const geo = new THREE.CylinderGeometry(radiusTop, radiusBottom, length, 14);
  geo.translate(0, -length * 0.5, 0);
  _charGeoCache.set(key, geo);
  return geo;
}

function getSculptedSarungGeo(): THREE.BufferGeometry {
  const key = 'sculpted_sarung_v1';
  const cached = _charGeoCache.get(key);
  if (cached) return cached;

  const pts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.24, 0.0),
    new THREE.Vector2(0.255, -0.18),
    new THREE.Vector2(0.265, -0.45),
    new THREE.Vector2(0.275, -0.74),
    new THREE.Vector2(0.24, -0.74),
  ];
  const geo = new THREE.LatheGeometry(pts, 20);
  geo.scale(1.06, 1.0, 0.66);
  geo.computeVertexNormals();
  _charGeoCache.set(key, geo);
  return geo;
}

function createSculptedHand(skinMat: THREE.Material, isLeft: boolean): THREE.Group {
  const hand = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), skinMat);
  palm.scale.set(0.86, 1.08, 0.56);
  palm.castShadow = true;

  const fingers = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.032, 4, 10), skinMat);
  fingers.scale.set(1.12, 0.92, 0.64);
  fingers.position.set(0, -0.046, 0.008);
  fingers.rotation.x = 0.16;

  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.028, 4, 8), skinMat);
  thumb.position.set(isLeft ? 0.036 : -0.036, -0.016, 0.022);
  thumb.rotation.z = isLeft ? -0.45 : 0.45;
  thumb.rotation.x = -0.3;

  hand.add(palm, fingers, thumb);
  return hand;
}

function createSculptedFootwear(
  style: 'boot' | 'sneaker' | 'dress' | 'selop' | 'flat',
  upperMat: THREE.Material,
  soleMat: THREE.Material,
  skinMat: THREE.Material,
  accentMat?: THREE.Material
): THREE.Group {
  const foot = new THREE.Group();
  // Mounted on kneePivot (knee at y = 0, ankle at y = -0.36, floor at y = -0.44)
  if (style === 'selop') {
    const bareFoot = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), skinMat);
    bareFoot.scale.set(0.95, 0.52, 1.65);
    bareFoot.position.set(0, -0.395, 0.042);

    const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.068, 0.026, 14), soleMat);
    sole.scale.set(0.96, 1, 1.75);
    sole.position.set(0, -0.427, 0.045);

    const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.070, 0.068, 14), upperMat);
    strap.rotation.x = Math.PI / 2;
    strap.scale.set(0.98, 1.0, 0.58);
    strap.position.set(0, -0.386, 0.058);

    foot.add(sole, bareFoot, strap);
    return foot;
  }

  // Sole grounded flush at y = -0.44
  const soleHeight = style === 'sneaker' ? 0.034 : 0.028;
  const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.072, soleHeight, 14), soleMat);
  sole.scale.set(0.96, 1, 1.78);
  sole.position.set(0, -0.44 + soleHeight * 0.5, 0.048);

  // Main upper vamp
  const upperHeight = style === 'boot' ? 0.12 : style === 'flat' ? 0.052 : 0.072;
  const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.068, upperHeight, 14), upperMat);
  upper.scale.set(0.94, 1, 1.48);
  upper.position.set(0, -0.44 + soleHeight + upperHeight * 0.45, 0.028);

  // Rounded toe dome
  const toe = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), upperMat);
  toe.scale.set(0.96, style === 'flat' ? 0.52 : 0.68, 1.25);
  toe.position.set(0, -0.44 + soleHeight + 0.024, 0.095);

  foot.add(sole, upper, toe);

  if (accentMat) {
    if (style === 'sneaker') {
      const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 8), accentMat);
      toeCap.scale.set(0.95, 0.48, 0.95);
      toeCap.position.set(0, -0.415, 0.118);
      foot.add(toeCap);
    } else if (style === 'boot') {
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.063, 0.015, 6, 14), accentMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.set(0, -0.31, 0.005);
      foot.add(cuff);
    }
  }
  return foot;
}

export function createRobloxCharacter(
  type: 'sal' | 'pak_rt' | 'bas' | 'warga' | 'kunti' | 'senja' | 'ustadz' | 'raim' | 'anindya' | 'hana' | 'bu_tejo',
  wargaConfig?: WargaVariantConfig
): CharacterModel {
  const root = new THREE.Group();

  // Materials
  const faceTexture = createRobloxFaceTexture(
    type,
    type === 'warga' ? wargaConfig?.skinColor : undefined
  );
  faceTexture.colorSpace = THREE.SRGBColorSpace;
  const defaultSkin =
    type === 'kunti'
      ? 0xE2E8F0
      : type === 'pak_rt' || type === 'ustadz'
      ? 0xC27838
      : type === 'senja' || type === 'anindya' || type === 'hana'
      ? 0xFED7AA
      : type === 'raim'
      ? 0xF59E0B
      : 0xFBBF24;
  const skinMaterial = new THREE.MeshStandardMaterial({
    color: type === 'warga' && wargaConfig?.skinColor ? wargaConfig.skinColor : defaultSkin,
    roughness: 0.8,
  });

  const headMaterials = [
    skinMaterial, // right
    skinMaterial, // left
    skinMaterial, // top
    skinMaterial, // bottom
    new THREE.MeshStandardMaterial({ map: faceTexture, roughness: 0.8 }), // front
    skinMaterial, // back
  ];

  // Colors based on character
  let torsoColor = 0x059669; // Sal green penjaga vest
  let pantsColor = 0x1E293B; // Dark navy trousers
  let sleeveColor = 0x10B981;

  if (type === 'pak_rt') {
    torsoColor = 0x78350F; // Batik brown gold
    pantsColor = 0x1E293B; // Dark formal trousers
    sleeveColor = 0x78350F;
  } else if (type === 'ustadz') {
    torsoColor = 0xFFFFFF; // White Baju Koko
    pantsColor = 0x064E3B; // Sarung green
    sleeveColor = 0xFFFFFF;
  } else if (type === 'senja') {
    torsoColor = 0xFDBA74; // Warm Peach Apricot Gingham Overshirt
    pantsColor = 0x92400E; // Rich Warm Mocha Khaki Trousers (Jelas dan Kontras dari Warna Kulit)
    sleeveColor = 0xFDBA74; // Peach Apricot short sleeves
  } else if (type === 'anindya') {
    torsoColor = 0x0D9488; // Sage teal researcher vest
    pantsColor = 0x334155; // Slate researcher trousers
    sleeveColor = 0xF8FAFC; // White blouse sleeves
  } else if (type === 'hana') {
    torsoColor = 0x059669; // Fresh emerald green florist apron
    pantsColor = 0x064E3B; // Dark green skirt/trousers
    sleeveColor = 0xFCE7F3; // Pastel pink blouse sleeves
  } else if (type === 'bu_tejo') {
    torsoColor = 0x059669; // Emerald green warteg apron
    pantsColor = 0x78350F; // Dark brown daster skirt
    sleeveColor = 0xC2410C; // Terracotta floral sleeves
  } else if (type === 'raim') {
    torsoColor = 0x1D4ED8; // Casual denim jacket
    pantsColor = 0x1E293B; // Dark casual jeans
    sleeveColor = 0x1D4ED8;
  } else if (type === 'bas') {
    torsoColor = 0x0F172A; // Modern dark techwear base
    pantsColor = 0x334155; // Tapered charcoal techwear cargo jogger
    sleeveColor = 0x1E293B; // Dark techwear sleeves
  } else if (type === 'warga') {
    torsoColor = wargaConfig?.torsoColor ?? 0x0284C7; // Varied villager shirt
    pantsColor = wargaConfig?.pantsColor ?? 0x475569;
    sleeveColor = wargaConfig?.sleeveColor ?? torsoColor;
  } else if (type === 'kunti') {
    torsoColor = 0xF8FAFC; // White dress
    pantsColor = 0xF1F5F9;
    sleeveColor = 0xF8FAFC;
  }

  const torsoMat = new THREE.MeshStandardMaterial({ color: torsoColor, roughness: 0.85 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.85 });
  const sleeveMat = new THREE.MeshStandardMaterial({ color: sleeveColor, roughness: 0.85 });

  const isSlimBody =
    type === 'senja' ||
    type === 'anindya' ||
    type === 'hana' ||
    type === 'bu_tejo' ||
    (type === 'warga' && (wargaConfig?.headStyle === 'hijab' || wargaConfig?.headStyle === 'hair_bob'));
  const torsoBaseY = 1.15;

  // 1. Sculpted Anatomical Torso (keeps 6 material groups so all front/back outfit textures stay crisp)
  const torsoGeo = getSculptedTorsoGeo(isSlimBody);
  let torsoMeshMat: THREE.Material | THREE.Material[] = torsoMat;

  if (type === 'sal') {
    const salTex = createSalClothingTexture();
    salTex.colorSpace = THREE.SRGBColorSpace;
    const salFrontMat = new THREE.MeshStandardMaterial({ map: salTex, roughness: 0.78 });
    const salSidesMat = new THREE.MeshStandardMaterial({ color: 0x047857, roughness: 0.85 });
    torsoMeshMat = [salSidesMat, salSidesMat, salSidesMat, salSidesMat, salFrontMat, salSidesMat];
  } else if (type === 'anindya') {
    const anindyaTex = createAnindyaClothingTexture();
    anindyaTex.colorSpace = THREE.SRGBColorSpace;
    const anindyaFrontMat = new THREE.MeshStandardMaterial({ map: anindyaTex, roughness: 0.78 });
    const anindyaSidesMat = new THREE.MeshStandardMaterial({ color: 0x0D9488, roughness: 0.85 });
    torsoMeshMat = [anindyaSidesMat, anindyaSidesMat, anindyaSidesMat, anindyaSidesMat, anindyaFrontMat, anindyaSidesMat];
  } else if (type === 'pak_rt') {
    const batikTex = createPakRtBatikTexture();
    batikTex.colorSpace = THREE.SRGBColorSpace;
    const batikFrontMat = new THREE.MeshStandardMaterial({ map: batikTex, roughness: 0.78 });
    const batikSidesMat = new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.85 });
    torsoMeshMat = [batikSidesMat, batikSidesMat, batikSidesMat, batikSidesMat, batikFrontMat, batikSidesMat];
  } else if (type === 'ustadz') {
    const kokoTex = createBajuKokoTexture();
    kokoTex.colorSpace = THREE.SRGBColorSpace;
    const kokoFrontMat = new THREE.MeshStandardMaterial({ map: kokoTex, roughness: 0.78 });
    const kokosidesMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.85 });
    torsoMeshMat = [kokosidesMat, kokosidesMat, kokosidesMat, kokosidesMat, kokoFrontMat, kokosidesMat];
  } else if (type === 'raim') {
    const raimTex = createRaimClothingTexture();
    raimTex.colorSpace = THREE.SRGBColorSpace;
    const raimFrontMat = new THREE.MeshStandardMaterial({ map: raimTex, roughness: 0.78 });
    const raimSidesMat = new THREE.MeshStandardMaterial({ color: 0x1D4ED8, roughness: 0.85 });
    torsoMeshMat = [raimSidesMat, raimSidesMat, raimSidesMat, raimSidesMat, raimFrontMat, raimSidesMat];
  } else if (type === 'bas') {
    const basTex = createBasClothingTexture();
    basTex.colorSpace = THREE.SRGBColorSpace;
    const basFrontMat = new THREE.MeshStandardMaterial({ map: basTex, roughness: 0.72 });
    const basSidesMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.8 });
    torsoMeshMat = [basSidesMat, basSidesMat, basSidesMat, basSidesMat, basFrontMat, basSidesMat];
  } else if (type === 'hana') {
    const hanaTex = createHanaClothingTexture();
    hanaTex.colorSpace = THREE.SRGBColorSpace;
    const hanaFrontMat = new THREE.MeshStandardMaterial({ map: hanaTex, roughness: 0.75 });
    const hanaSidesMat = new THREE.MeshStandardMaterial({ color: 0x047857, roughness: 0.82 });
    torsoMeshMat = [hanaSidesMat, hanaSidesMat, hanaSidesMat, hanaSidesMat, hanaFrontMat, hanaSidesMat];
  } else if (type === 'bu_tejo') {
    const buTejoTex = createBuTejoClothingTexture();
    buTejoTex.colorSpace = THREE.SRGBColorSpace;
    const buTejoFrontMat = new THREE.MeshStandardMaterial({ map: buTejoTex, roughness: 0.75 });
    const buTejoSidesMat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.82 });
    torsoMeshMat = [buTejoSidesMat, buTejoSidesMat, buTejoSidesMat, buTejoSidesMat, buTejoFrontMat, buTejoSidesMat];
  } else if (type === 'senja') {
    const senjaTex = createSenjaClothingTexture();
    senjaTex.colorSpace = THREE.SRGBColorSpace;
    const senjaFrontMat = new THREE.MeshStandardMaterial({ map: senjaTex, roughness: 0.78 });
    const senjaSidesMat = new THREE.MeshStandardMaterial({ color: 0xFDBA74, roughness: 0.85 });
    torsoMeshMat = [senjaSidesMat, senjaSidesMat, senjaSidesMat, senjaSidesMat, senjaFrontMat, senjaSidesMat];
  } else if (type === 'warga') {
    const inferredStyle: WargaOutfitStyle =
      wargaConfig?.outfitStyle ??
      (wargaConfig?.headStyle === 'caping'
        ? 'kebun_flanel'
        : wargaConfig?.headStyle === 'hijab'
        ? 'batik_gamis'
        : wargaConfig?.headStyle === 'cap'
        ? 'jaket_karang_taruna'
        : wargaConfig?.headStyle === 'hair_bob'
        ? 'cardigan_floral'
        : wargaConfig?.headStyle === 'peci'
        ? 'baju_koko_sarung'
        : 'kaos_komunitas');

    const { frontTex, backTex, sideColor, sarungTex } = createWargaOutfitTextures(inferredStyle, torsoColor);
    const wargaFrontMat = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.80 });
    const wargaBackMat = new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.80 });
    const wargaSideMat = new THREE.MeshStandardMaterial({ color: sideColor, roughness: 0.86 });
    torsoMeshMat = [wargaSideMat, wargaSideMat, wargaSideMat, wargaSideMat, wargaFrontMat, wargaBackMat];
    if (sarungTex) {
      pantsMat.map = sarungTex;
      pantsMat.color.setHex(0xFFFFFF);
      pantsMat.needsUpdate = true;
    }
  }

  const torso = new THREE.Mesh(torsoGeo, torsoMeshMat);
  torso.position.y = torsoBaseY;
  torso.castShadow = true;
  root.add(torso);

  // 3D Sculpted Neck bridging clavicle to skull
  const neckMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.072, 0.088, 0.15, 14),
    skinMaterial
  );
  neckMesh.position.y = 0.35;
  neckMesh.castShadow = true;
  torso.add(neckMesh);

  // 3D Outfit Details for Warga Villagers (fitted to sculpted torso dimensions)
  if (type === 'warga') {
    const style =
      wargaConfig?.outfitStyle ??
      (wargaConfig?.headStyle === 'caping'
        ? 'kebun_flanel'
        : wargaConfig?.headStyle === 'hijab'
        ? 'batik_gamis'
        : wargaConfig?.headStyle === 'cap'
        ? 'jaket_karang_taruna'
        : wargaConfig?.headStyle === 'hair_bob'
        ? 'cardigan_floral'
        : wargaConfig?.headStyle === 'peci'
        ? 'baju_koko_sarung'
        : 'kaos_komunitas');

    const waistW = isSlimBody ? 0.45 : 0.49;
    const waistD = isSlimBody ? 0.26 : 0.28;

    if (style === 'kebun_flanel') {
      const belt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.25, 0.055, 16),
        new THREE.MeshStandardMaterial({ color: 0x451A03, roughness: 0.72 })
      );
      belt.scale.set(1.04, 1, 0.58);
      belt.position.y = -0.26;
      const buckle = new THREE.Mesh(
        new THREE.BoxGeometry(0.075, 0.06, 0.025),
        new THREE.MeshStandardMaterial({ color: 0xF59E0B, metalness: 0.7, roughness: 0.28 })
      );
      buckle.position.set(0, -0.26, waistD * 0.50);
      const apronPocket = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.16, 0.03),
        new THREE.MeshStandardMaterial({ color: 0x92400E, roughness: 0.85 })
      );
      apronPocket.position.set(0, -0.05, 0.145);
      torso.add(belt, buckle, apronPocket);
    } else if (style === 'batik_gamis') {
      const selendang = new THREE.Mesh(
        new THREE.TorusGeometry(0.22, 0.035, 8, 18),
        new THREE.MeshStandardMaterial({ color: 0xFCD34D, roughness: 0.6 })
      );
      selendang.scale.set(1.12, 1.0, 0.68);
      selendang.position.set(0, 0.10, 0);
      selendang.rotation.set(Math.PI / 2 - 0.35, 0.45, 0);
      const tunicFlare = new THREE.Mesh(
        new THREE.CylinderGeometry(0.23, 0.28, 0.18, 16),
        new THREE.MeshStandardMaterial({ color: 0x064E3B, roughness: 0.82 })
      );
      tunicFlare.scale.set(1.06, 1, 0.62);
      tunicFlare.position.y = -0.26;
      torso.add(selendang, tunicFlare);
    } else if (style === 'jaket_karang_taruna') {
      const collar = new THREE.Mesh(
        new THREE.TorusGeometry(0.115, 0.032, 8, 16),
        new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.75 })
      );
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, 0.31, -0.01);
      const hemBand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.23, 0.24, 0.07, 16),
        new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.75 })
      );
      hemBand.scale.set(1.06, 1, 0.60);
      hemBand.position.y = -0.27;
      torso.add(collar, hemBand);
    } else if (style === 'cardigan_floral') {
      const sash = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.23, 0.045, 16),
        new THREE.MeshStandardMaterial({ color: 0xFFF1F2, roughness: 0.65 })
      );
      sash.scale.set(1.02, 1, 0.58);
      sash.position.y = -0.22;
      const clasp = new THREE.Mesh(
        new THREE.SphereGeometry(0.032, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0xFBBF24, metalness: 0.6, roughness: 0.25 })
      );
      clasp.position.set(0.09, -0.22, 0.135);
      const strap = new THREE.Mesh(
        new THREE.BoxGeometry(waistW + 0.06, 0.038, waistD + 0.03),
        new THREE.MeshStandardMaterial({ color: 0x9D174D, roughness: 0.8 })
      );
      strap.position.set(0, 0.05, 0);
      strap.rotation.z = -0.58;
      torso.add(sash, clasp, strap);
    } else if (style === 'baju_koko_sarung') {
      const collar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.12, 0.065, 14),
        new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.7 })
      );
      collar.position.y = 0.325;
      const sarungFold = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.25, 0.12, 18),
        new THREE.MeshStandardMaterial({ color: 0x0F766E, roughness: 0.85 })
      );
      sarungFold.scale.set(1.05, 1, 0.62);
      sarungFold.position.y = -0.26;
      const sarungGoldTrim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.245, 0.245, 0.024, 18),
        new THREE.MeshStandardMaterial({ color: 0xF59E0B, roughness: 0.45 })
      );
      sarungGoldTrim.scale.set(1.06, 1, 0.63);
      sarungGoldTrim.position.y = -0.21;
      torso.add(collar, sarungFold, sarungGoldTrim);
    } else {
      // 'kaos_komunitas': Contoured Mini Explorer Backpack & Shoulder Straps
      const packMat = new THREE.MeshStandardMaterial({ color: 0x1E3A8A, roughness: 0.75 });
      const packTrim = new THREE.MeshStandardMaterial({ color: 0x38BDF8, roughness: 0.48 });
      const packBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.24, 6, 12), packMat);
      packBody.scale.set(1.35, 1.0, 0.75);
      packBody.position.set(0, 0.03, -0.20);
      packBody.castShadow = true;
      const packPocket = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.19, 0.06), packTrim);
      packPocket.position.set(0, -0.07, -0.29);
      const strapL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.56, 0.29), packMat);
      strapL.position.set(-0.16, 0.02, 0);
      const strapR = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.56, 0.29), packMat);
      strapR.position.set(0.16, 0.02, 0);
      torso.add(packBody, packPocket, strapL, strapR);
    }
  }

  // Neat contoured belt for Senja
  if (type === 'senja') {
    const beltMat = new THREE.MeshStandardMaterial({ color: 0x451A03, roughness: 0.7 });
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.23, 0.042, 16), beltMat);
    belt.scale.set(1.02, 1, 0.58);
    belt.position.y = -0.27;
    const buckle = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.05, 0.02),
      new THREE.MeshStandardMaterial({ color: 0xD1D5DB, metalness: 0.65, roughness: 0.28 })
    );
    buckle.position.set(0, -0.27, 0.135);
    torso.add(belt, buckle);
  }

  // 2. Sculpted Realistic Head with Subtle Proportional Ears & Nose
  const headGeo = getSculptedHeadGeo();
  const head = new THREE.Mesh(headGeo, headMaterials);
  head.position.y = 0.53;
  head.castShadow = true;
  torso.add(head);

  // Subtle 3D Ears & Nose tailored to 0.32 x 0.38 x 0.34 head silhouette
  const hasHijab = type === 'warga' && wargaConfig?.headStyle === 'hijab';
  if (!hasHijab) {
    const earGeo = new THREE.SphereGeometry(0.030, 10, 8);
    const earL = new THREE.Mesh(earGeo, skinMaterial);
    earL.scale.set(0.45, 1.25, 0.75);
    earL.position.set(-0.150, -0.012, -0.015);
    earL.rotation.x = -0.12;
    const earR = new THREE.Mesh(earGeo, skinMaterial);
    earR.scale.set(0.45, 1.25, 0.75);
    earR.position.set(0.150, -0.012, -0.015);
    earR.rotation.x = -0.12;
    head.add(earL, earR);
  }
  if (type !== 'kunti') {
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.020, 10, 8), skinMaterial);
    nose.scale.set(0.68, 1.05, 0.92);
    nose.position.set(0, -0.018, 0.158);
    head.add(nose);
  }

  // Unified Parametric Hair & Headgear on Head
  if (type === 'sal') {
    // Clean Sculpted Two-Block Comma Hair
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x1C1917, roughness: 0.68 });
    const bangsMat = new THREE.MeshStandardMaterial({ color: 0x241F1D, roughness: 0.65 });

    const hairCap = new THREE.Mesh(getSculptedHairCapGeo('comma'), hairMat);
    hairCap.castShadow = true;
    const bangs = new THREE.Mesh(getSculptedBangsGeo('comma'), bangsMat);
    bangs.castShadow = true;
    head.add(hairCap, bangs);
  } else if (type === 'pak_rt') {
    // Under-peci sculpted dark hair + Snug Indonesian Velvet Peci + Glasses + Mustache
    const hairUnder = new THREE.Mesh(
      getSculptedHairCapGeo('under_hat'),
      new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.85 })
    );
    head.add(hairUnder);

    const peciMat = new THREE.MeshStandardMaterial({ color: 0x09090B, roughness: 0.88 });
    const peci = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.180, 0.13, 24), peciMat);
    peci.scale.set(0.99, 1, 1.07);
    peci.position.set(0, 0.156, -0.008);
    peci.castShadow = true;
    head.add(peci);

    const peciGoldTrim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.181, 0.183, 0.020, 24),
      new THREE.MeshStandardMaterial({ color: 0xFACC15, metalness: 0.65, roughness: 0.28 })
    );
    peciGoldTrim.scale.set(0.99, 1, 1.07);
    peciGoldTrim.position.y = -0.055;
    peci.add(peciGoldTrim);

    const peciPin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.010, 12),
      new THREE.MeshStandardMaterial({ color: 0xFDE047, metalness: 0.8, roughness: 0.2 })
    );
    peciPin.rotation.x = Math.PI / 2;
    peciPin.position.set(-0.068, 0.008, 0.175);
    peci.add(peciPin);

    // 3D Gold-Rimmed Reading Glasses aligned cleanly to eyes
    const glassGoldMat = new THREE.MeshStandardMaterial({ color: 0xF59E0B, metalness: 0.75, roughness: 0.25 });
    const glassesBridge = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.010, 0.016), glassGoldMat);
    glassesBridge.position.set(0, 0.042, 0.172);
    const rimL = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.0045, 6, 16), glassGoldMat);
    rimL.position.set(-0.060, 0.036, 0.168);
    const rimR = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.0045, 6, 16), glassGoldMat);
    rimR.position.set(0.060, 0.036, 0.168);
    head.add(glassesBridge, rimL, rimR);

    // Sleek 3D Sculpted Mustache
    const mustache = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.015, 0.092, 6, 10),
      new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.92 })
    );
    mustache.rotation.z = Math.PI / 2;
    mustache.scale.set(0.85, 1, 0.55);
    mustache.position.set(0, -0.046, 0.168);
    head.add(mustache);

    head.add(createPakRtOverheadBadge());
  } else if (type === 'ustadz') {
    const hairUnder = new THREE.Mesh(
      getSculptedHairCapGeo('under_hat'),
      new THREE.MeshStandardMaterial({ color: 0x18181B, roughness: 0.85 })
    );
    head.add(hairUnder);

    const peci = new THREE.Mesh(
      new THREE.CylinderGeometry(0.168, 0.180, 0.125, 24),
      new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.7 })
    );
    peci.scale.set(0.99, 1, 1.07);
    peci.position.set(0, 0.156, -0.008);
    peci.castShadow = true;
    head.add(peci);

    const peciGold = new THREE.Mesh(
      new THREE.CylinderGeometry(0.181, 0.183, 0.018, 24),
      new THREE.MeshStandardMaterial({ color: 0xF59E0B, roughness: 0.3, metalness: 0.55 })
    );
    peciGold.scale.set(0.99, 1, 1.07);
    peciGold.position.y = -0.052;
    peci.add(peciGold);

    // Sculpted draped emerald sorban cloth over right shoulder
    const sorbanMat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.88 });
    const sorban = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.38, 6, 12), sorbanMat);
    sorban.scale.set(1.05, 1.0, 1.55);
    sorban.position.set(0.19, 0.08, 0.01);
    sorban.rotation.z = -0.08;
    torso.add(sorban);

    head.add(createUstadzOverheadBadge());
  } else if (type === 'bu_tejo') {
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x1C1917, roughness: 0.8 });
    const hairCap = new THREE.Mesh(getSculptedHairCapGeo('parted'), hairMat);
    hairCap.castShadow = true;
    head.add(hairCap);

    // Neat low Javanese Sanggul / Konde hair bun + golden tusuk konde
    const bunMesh = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), hairMat);
    bunMesh.position.set(0, 0.02, -0.175);
    bunMesh.scale.set(1.12, 0.92, 0.72);
    head.add(bunMesh);

    const pinMat = new THREE.MeshStandardMaterial({ color: 0xFACC15, metalness: 0.8, roughness: 0.2 });
    const hairpin = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.28, 8), pinMat);
    hairpin.rotation.z = Math.PI / 3;
    hairpin.position.set(0, 0.025, -0.185);
    head.add(hairpin);

    head.add(createBuTejoOverheadBadge());
  } else if (type === 'senja') {
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x1C1917, roughness: 0.82 });
    const hairBackMat = new THREE.MeshStandardMaterial({
      color: 0x1C1917,
      roughness: 0.82,
      side: THREE.DoubleSide,
    });

    const hairCap = new THREE.Mesh(getSculptedHairCapGeo('parted'), hairMat);
    hairCap.castShadow = true;
    const bangs = new THREE.Mesh(getSculptedBangsGeo('curtain'), hairMat);
    const hairBack = new THREE.Mesh(getSculptedLongHairGeo('shoulder'), hairBackMat);
    hairBack.position.set(0, -0.09, -0.01);
    hairBack.castShadow = true;
    head.add(hairCap, bangs, hairBack);

    // Slim cheek-framing side locks positioned cleanly outside the cheekbones
    for (const side of [-1, 1]) {
      const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.020, 0.18, 6, 8), hairMat);
      lock.scale.set(0.62, 1, 1.1);
      lock.position.set(side * 0.162, -0.07, 0.008);
      head.add(lock);
    }

    // Jasmine flower hairpin
    const pinGroup = new THREE.Group();
    pinGroup.position.set(0.154, 0.105, 0.075);
    const pinPetal = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.5 })
    );
    pinPetal.scale.set(0.6, 1, 1);
    const pinCenter = new THREE.Mesh(
      new THREE.SphereGeometry(0.010, 6, 6),
      new THREE.MeshStandardMaterial({ color: 0xFACC15 })
    );
    pinCenter.position.x = 0.010;
    pinGroup.add(pinPetal, pinCenter);
    head.add(pinGroup);

    head.add(createSenjaOverheadBadge());
  } else if (type === 'anindya') {
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x24140E, roughness: 0.82 });
    const hairBackMat = new THREE.MeshStandardMaterial({
      color: 0x24140E,
      roughness: 0.82,
      side: THREE.DoubleSide,
    });

    const hairCap = new THREE.Mesh(getSculptedHairCapGeo('parted'), hairMat);
    hairCap.castShadow = true;
    const bangs = new THREE.Mesh(getSculptedBangsGeo('curtain'), hairMat);
    const hairBack = new THREE.Mesh(getSculptedLongHairGeo('long'), hairBackMat);
    hairBack.position.set(0, -0.15, -0.01);
    hairBack.castShadow = true;
    head.add(hairCap, bangs, hairBack);

    for (const side of [-1, 1]) {
      const sideLock = new THREE.Mesh(new THREE.CapsuleGeometry(0.021, 0.24, 6, 8), hairMat);
      sideLock.scale.set(0.64, 1, 1.1);
      sideLock.position.set(side * 0.163, -0.08, 0.010);
      head.add(sideLock);
    }

    // Emerald & Gold Nature Flower Hairpin
    const hairpin = new THREE.Group();
    hairpin.position.set(0.160, 0.105, 0.070);
    hairpin.rotation.y = Math.PI / 2 - 0.35;
    const gemCenter = new THREE.Mesh(
      new THREE.SphereGeometry(0.019, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xFACC15, metalness: 0.8, roughness: 0.2 })
    );
    hairpin.add(gemCenter);
    const emeraldMat = new THREE.MeshStandardMaterial({ color: 0x10B981, roughness: 0.3 });
    for (let p = 0; p < 5; p++) {
      const a = (p * Math.PI * 2) / 5;
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), emeraldMat);
      petal.scale.set(0.9, 1.2, 0.4);
      petal.position.set(Math.cos(a) * 0.027, Math.sin(a) * 0.027, 0);
      hairpin.add(petal);
    }
    head.add(hairpin);

    head.add(createAnindyaOverheadBadge());
  } else if (type === 'hana') {
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x3E1F11, roughness: 0.82 });
    const hairBackMat = new THREE.MeshStandardMaterial({
      color: 0x3E1F11,
      roughness: 0.82,
      side: THREE.DoubleSide,
    });

    const hairCap = new THREE.Mesh(getSculptedHairCapGeo('parted'), hairMat);
    hairCap.castShadow = true;
    const bangs = new THREE.Mesh(getSculptedBangsGeo('side_sweep'), hairMat);
    const hairBack = new THREE.Mesh(getSculptedLongHairGeo('mid'), hairBackMat);
    hairBack.position.set(0, -0.12, -0.01);
    hairBack.castShadow = true;
    head.add(hairCap, bangs, hairBack);

    for (const side of [-1, 1]) {
      const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.020, 0.22, 6, 8), hairMat);
      lock.scale.set(0.64, 1, 1.1);
      lock.position.set(side * 0.163, -0.075, 0.008);
      head.add(lock);
    }

    // Rose hairpin
    const rosePin = new THREE.Group();
    rosePin.position.set(0.160, 0.105, 0.070);
    const roseFlower = new THREE.Mesh(
      new THREE.SphereGeometry(0.030, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xE11D48, roughness: 0.35 })
    );
    const roseLeaf = new THREE.Mesh(
      new THREE.ConeGeometry(0.020, 0.045, 6),
      new THREE.MeshStandardMaterial({ color: 0x16A34A })
    );
    roseLeaf.rotation.z = Math.PI / 3;
    roseLeaf.position.set(0.022, -0.012, 0);
    rosePin.add(roseFlower, roseLeaf);
    head.add(rosePin);

    // Florist Apron Pocket & Flower on Sculpted Torso
    const pocket = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.20, 0.03),
      new THREE.MeshStandardMaterial({ color: 0x047857, roughness: 0.8 })
    );
    pocket.position.set(0, -0.07, 0.145);
    const pocketFlower = new THREE.Mesh(
      new THREE.SphereGeometry(0.030, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xFACC15 })
    );
    pocketFlower.position.set(0.08, 0.04, 0.155);
    torso.add(pocket, pocketFlower);

    head.add(createHanaOverheadBadge());
  } else if (type === 'raim') {
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x1E1B18, roughness: 0.82 });
    const hairCap = new THREE.Mesh(getSculptedHairCapGeo('spiky'), hairMat);
    hairCap.castShadow = true;
    const bangs = new THREE.Mesh(getSculptedBangsGeo('spiky'), hairMat);
    bangs.castShadow = true;
    head.add(hairCap, bangs);

    head.add(createRaimOverheadBadge());
  } else if (type === 'bas') {
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x1C1917, roughness: 0.72 });
    const hairCap = new THREE.Mesh(getSculptedHairCapGeo('under_hat'), hairMat);
    const bangs = new THREE.Mesh(getSculptedBangsGeo('side_sweep'), hairMat);
    head.add(hairCap, bangs);

    // Snug Streetwear Bucket Hat
    const hatGroup = new THREE.Group();
    hatGroup.position.set(0, 0.115, -0.005);
    const hatMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.62 });
    const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.190, 0.14, 24), hatMat);
    hatCrown.scale.set(0.99, 1, 1.06);
    hatCrown.position.y = 0.07;

    const bandMat = new THREE.MeshStandardMaterial({ color: 0xEA580C, roughness: 0.48 });
    const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.184, 0.190, 0.04, 24), bandMat);
    hatBand.scale.set(0.99, 1, 1.06);
    hatBand.position.y = 0.03;

    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.190, 0.290, 0.032, 24), hatMat);
    brim.scale.set(0.99, 1, 1.06);
    brim.position.y = 0.006;

    const cyanRimMat = new THREE.MeshStandardMaterial({ color: 0x06B6D4, roughness: 0.38 });
    const brimRim = new THREE.Mesh(new THREE.TorusGeometry(0.286, 0.010, 6, 24), cyanRimMat);
    brimRim.rotation.x = Math.PI / 2;
    brimRim.scale.set(0.99, 1.06, 1);
    brimRim.position.y = -0.004;

    // Sport Sunglasses propped cleanly on hat front
    const glassesGroup = new THREE.Group();
    glassesGroup.position.set(0, 0.065, 0.192);
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x09090B, roughness: 0.3, metalness: 0.55 });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.042, 0.030), frameMat);
    const lensMat = new THREE.MeshStandardMaterial({
      color: 0x06B6D4,
      emissive: 0x0284C7,
      emissiveIntensity: 0.22,
      roughness: 0.1,
      metalness: 0.85,
    });
    const leftLens = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.048, 0.022), lensMat);
    leftLens.position.set(-0.054, -0.005, 0.010);
    const rightLens = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.048, 0.022), lensMat);
    rightLens.position.set(0.054, -0.005, 0.010);
    glassesGroup.add(frame, leftLens, rightLens);

    hatGroup.add(hatCrown, hatBand, brim, brimRim, glassesGroup);
    head.add(hatGroup);

    // Wireless Earbud
    const earbudMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, metalness: 0.8, roughness: 0.2 });
    const earbud = new THREE.Mesh(new THREE.SphereGeometry(0.020, 8, 8), earbudMat);
    earbud.position.set(0.164, -0.012, 0.005);
    head.add(earbud);

    head.add(createBasOverheadBadge());
  } else if (type === 'kunti') {
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x020617, roughness: 0.95 });
    const hairFlowMat = new THREE.MeshStandardMaterial({
      color: 0x020617,
      roughness: 0.95,
      side: THREE.DoubleSide,
    });
    const hairCap = new THREE.Mesh(getSculptedHairCapGeo('parted'), hairMat);
    const hairFlow = new THREE.Mesh(getSculptedLongHairGeo('ghost'), hairFlowMat);
    hairFlow.position.set(0, -0.28, -0.01);
    head.add(hairCap, hairFlow);
  } else if (type === 'warga') {
    const style = wargaConfig?.headStyle ?? 'hair_short';
    const hairColor = wargaConfig?.hairColor ?? 0x1C1917;
    const hairMat = new THREE.MeshStandardMaterial({
      color: hairColor,
      roughness: 0.82,
    });
    const hairBackMat = new THREE.MeshStandardMaterial({
      color: hairColor,
      roughness: 0.82,
      side: THREE.DoubleSide,
    });
    const hatMat = new THREE.MeshStandardMaterial({
      color: wargaConfig?.hatColor ?? 0xD97706,
      roughness: 0.78,
    });

    if (style === 'caping') {
      const hairCap = new THREE.Mesh(getSculptedHairCapGeo('under_hat'), hairMat);
      const capingCone = new THREE.Mesh(new THREE.ConeGeometry(0.40, 0.21, 24), hatMat);
      capingCone.position.y = 0.215;
      capingCone.castShadow = true;
      const capingCrown = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.18, 0.05, 18),
        new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.85 })
      );
      capingCrown.position.y = 0.13;
      head.add(hairCap, capingCrown, capingCone);
    } else if (style === 'peci') {
      const hairUnder = new THREE.Mesh(getSculptedHairCapGeo('under_hat'), hairMat);
      const peci = new THREE.Mesh(
        new THREE.CylinderGeometry(0.168, 0.180, 0.125, 24),
        new THREE.MeshStandardMaterial({ color: wargaConfig?.hatColor ?? 0x18181B, roughness: 0.88 })
      );
      peci.scale.set(0.99, 1, 1.07);
      peci.position.set(0, 0.156, -0.008);
      peci.castShadow = true;
      head.add(hairUnder, peci);
    } else if (style === 'hijab') {
      const hijabMat = new THREE.MeshStandardMaterial({
        color: wargaConfig?.hatColor ?? 0x10B981,
        roughness: 0.78,
        side: THREE.DoubleSide,
      });
      const hijabDrapeMat = new THREE.MeshStandardMaterial({
        color: wargaConfig?.hatColor ?? 0x10B981,
        roughness: 0.78,
        side: THREE.DoubleSide,
      });
      // Contoured hijab hood with open oval face window
      const hijabHood = new THREE.Mesh(getSculptedHijabHoodGeo(), hijabMat);
      hijabHood.position.set(0, 0.004, 0);
      hijabHood.castShadow = true;

      const hijabNeck = new THREE.Mesh(
        new THREE.CylinderGeometry(0.122, 0.158, 0.20, 20),
        hijabMat
      );
      hijabNeck.scale.set(1.02, 1, 0.88);
      hijabNeck.position.set(0, -0.17, -0.012);

      // Shoulder shawl drape covering upper torso shoulders cleanly
      const hijabDrape = new THREE.Mesh(
        new THREE.ConeGeometry(0.255, 0.28, 22, 1, true),
        hijabDrapeMat
      );
      hijabDrape.scale.set(1.04, 1, 0.66);
      hijabDrape.position.set(0, 0.23, -0.01);
      torso.add(hijabDrape);
      head.add(hijabHood, hijabNeck);
    } else if (style === 'hair_bob') {
      const hairCap = new THREE.Mesh(getSculptedHairCapGeo('parted'), hairMat);
      hairCap.castShadow = true;
      const bangs = new THREE.Mesh(getSculptedBangsGeo('side_sweep'), hairMat);
      const bobBack = new THREE.Mesh(getSculptedLongHairGeo('bob'), hairBackMat);
      bobBack.position.set(0, -0.04, -0.01);
      bobBack.castShadow = true;

      for (const side of [-1, 1]) {
        const sideBob = new THREE.Mesh(new THREE.CapsuleGeometry(0.019, 0.135, 6, 8), hairMat);
        sideBob.scale.set(0.60, 1, 1.05);
        sideBob.position.set(side * 0.148, -0.048, -0.004);
        sideBob.rotation.z = side * 0.08;
        head.add(sideBob);
      }
      const ribbon = new THREE.Mesh(
        new THREE.SphereGeometry(0.026, 8, 8),
        new THREE.MeshStandardMaterial({ color: wargaConfig?.hatColor ?? 0xF43F5E, roughness: 0.45 })
      );
      ribbon.scale.set(0.55, 0.85, 1.2);
      ribbon.position.set(0.132, 0.118, 0.068);
      ribbon.rotation.z = -0.35;
      head.add(hairCap, bangs, bobBack, ribbon);
    } else if (style === 'cap') {
      const hairCap = new THREE.Mesh(getSculptedHairCapGeo('under_hat'), hairMat);
      const bangs = new THREE.Mesh(getSculptedBangsGeo('side_sweep'), hairMat);
      const capCrown = new THREE.Mesh(
        new THREE.SphereGeometry(0.180, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
        hatMat
      );
      capCrown.scale.set(0.98, 0.88, 1.05);
      capCrown.position.set(0, 0.068, -0.005);
      capCrown.castShadow = true;

      const capVisorMat = new THREE.MeshStandardMaterial({
        color: wargaConfig?.hatColor ?? 0xD97706,
        roughness: 0.78,
        side: THREE.DoubleSide,
      });
      const capVisor = new THREE.Mesh(
        new THREE.CylinderGeometry(0.162, 0.175, 0.022, 18, 1, false, -Math.PI * 0.34, Math.PI * 0.68),
        capVisorMat
      );
      capVisor.scale.set(0.98, 1, 1.24);
      capVisor.position.set(0, 0.095, 0.105);
      capVisor.rotation.x = 0.08;
      head.add(hairCap, bangs, capCrown, capVisor);
    } else {
      // hair_short
      const hairCap = new THREE.Mesh(getSculptedHairCapGeo('short'), hairMat);
      hairCap.castShadow = true;
      const bangs = new THREE.Mesh(getSculptedBangsGeo('side_sweep'), hairMat);
      head.add(hairCap, bangs);
    }

    if (wargaConfig?.name) {
      head.add(createWargaOverheadBadge(wargaConfig.name, wargaConfig.role || 'Warga Desa'));
    }
  }

  // 3. Articulated Sculpted Arms (Shoulder Pivot -> Upper Arm -> Elbow Forearm Pivot -> Sculpted Hand)
  const shoulderX = isSlimBody ? 0.275 : 0.305;
  const shoulderY = 0.22;

  const inferredWargaOutfit: WargaOutfitStyle =
    type === 'warga'
      ? wargaConfig?.outfitStyle ??
        (wargaConfig?.headStyle === 'caping'
          ? 'kebun_flanel'
          : wargaConfig?.headStyle === 'hijab'
          ? 'batik_gamis'
          : wargaConfig?.headStyle === 'cap'
          ? 'jaket_karang_taruna'
          : wargaConfig?.headStyle === 'hair_bob'
          ? 'cardigan_floral'
          : wargaConfig?.headStyle === 'peci'
          ? 'baju_koko_sarung'
          : 'kaos_komunitas')
      : 'kaos_komunitas';

  const isShortSleeve =
    type === 'senja' ||
    (type === 'warga' && (inferredWargaOutfit === 'kebun_flanel' || inferredWargaOutfit === 'kaos_komunitas'));

  const upperArmGeo = getLimbSegmentGeo(0.064, 0.054, 0.26);
  const forearmGeo = getLimbSegmentGeo(0.052, 0.041, 0.24);
  const forearmMat = isShortSleeve ? skinMaterial : sleeveMat;

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-shoulderX, shoulderY, 0);
  const leftShoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.070, 12, 10), sleeveMat);
  leftShoulderCap.scale.set(0.95, 1.0, 0.92);
  leftShoulderCap.castShadow = true;
  const leftUpperArm = new THREE.Mesh(upperArmGeo, sleeveMat);
  leftUpperArm.castShadow = true;

  const leftForearmPivot = new THREE.Group();
  leftForearmPivot.position.set(0, -0.26, 0);
  const leftElbow = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), forearmMat);
  const leftForearm = new THREE.Mesh(forearmGeo, forearmMat);
  leftForearm.castShadow = true;
  const leftHand = createSculptedHand(skinMaterial, true);
  leftHand.position.set(0, -0.245, 0);
  leftForearmPivot.add(leftElbow, leftForearm, leftHand);
  leftArmPivot.add(leftShoulderCap, leftUpperArm, leftForearmPivot);
  torso.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(shoulderX, shoulderY, 0);
  const rightShoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.070, 12, 10), sleeveMat);
  rightShoulderCap.scale.set(0.95, 1.0, 0.92);
  rightShoulderCap.castShadow = true;
  const rightUpperArm = new THREE.Mesh(upperArmGeo, sleeveMat);
  rightUpperArm.castShadow = true;

  const rightForearmPivot = new THREE.Group();
  rightForearmPivot.position.set(0, -0.26, 0);
  const rightElbow = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), forearmMat);
  const rightForearm = new THREE.Mesh(forearmGeo, forearmMat);
  rightForearm.castShadow = true;
  const rightHand = createSculptedHand(skinMaterial, false);
  rightHand.position.set(0, -0.245, 0);
  rightForearmPivot.add(rightElbow, rightForearm, rightHand);
  rightArmPivot.add(rightShoulderCap, rightUpperArm, rightForearmPivot);
  torso.add(rightArmPivot);

  // Rolled sleeve cuffs for short-sleeve characters (Senja, Kebun Flanel, Kaos Komunitas)
  if (isShortSleeve) {
    const rolledCuffColor =
      type === 'senja'
        ? 0xFED7AA
        : inferredWargaOutfit === 'kebun_flanel'
        ? 0xFEF3C7
        : 0x1E3A8A;
    const rolledCuffMat = new THREE.MeshStandardMaterial({ color: rolledCuffColor, roughness: 0.72 });
    for (const armUpper of [leftUpperArm, rightUpperArm]) {
      const cuffRing = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.042, 14), rolledCuffMat);
      cuffRing.position.y = -0.235;
      armUpper.add(cuffRing);
    }
  }

  // If Pak RT: Gold wrist cuffs
  if (type === 'pak_rt') {
    const cuffMat = new THREE.MeshStandardMaterial({ color: 0xFACC15, roughness: 0.4 });
    for (const forearm of [leftForearm, rightForearm]) {
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.046, 0.042, 14), cuffMat);
      cuff.position.y = -0.21;
      forearm.add(cuff);
    }
  }

  // Varied sleeve cuffs & wristbands for Warga Villagers
  if (type === 'warga') {
    if (inferredWargaOutfit === 'kaos_komunitas') {
      const sweatband = new THREE.Mesh(
        new THREE.CylinderGeometry(0.046, 0.045, 0.055, 14),
        new THREE.MeshStandardMaterial({ color: 0x38BDF8, roughness: 0.55 })
      );
      sweatband.position.y = -0.19;
      leftForearm.add(sweatband);
    } else if (inferredWargaOutfit === 'jaket_karang_taruna') {
      const cuffMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.6 });
      const stripeMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.7 });
      for (const forearm of [leftForearm, rightForearm]) {
        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.045, 0.052, 14), cuffMat);
        cuff.position.y = -0.215;
        forearm.add(cuff);
      }
      for (const upper of [leftUpperArm, rightUpperArm]) {
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.056, 0.14, 14), stripeMat);
        band.position.y = -0.12;
        upper.add(band);
      }
    } else if (inferredWargaOutfit === 'batik_gamis' || inferredWargaOutfit === 'baju_koko_sarung') {
      const cuffColor = inferredWargaOutfit === 'batik_gamis' ? 0xFCD34D : 0x1E293B;
      const cuffMat = new THREE.MeshStandardMaterial({ color: cuffColor, roughness: 0.65 });
      for (const forearm of [leftForearm, rightForearm]) {
        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.045, 0.044, 14), cuffMat);
        cuff.position.y = -0.215;
        forearm.add(cuff);
      }
    } else if (inferredWargaOutfit === 'cardigan_floral') {
      const cuffMat = new THREE.MeshStandardMaterial({ color: 0xFFF1F2, roughness: 0.7 });
      for (const forearm of [leftForearm, rightForearm]) {
        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.045, 0.048, 14), cuffMat);
        cuff.position.y = -0.215;
        forearm.add(cuff);
      }
    }
  }

  // If Bas: 3D hoodie collar, drawstrings, tactical cross-body sling, and smartwatch fitted to sculpted torso
  if (type === 'bas') {
    const hoodCollar = new THREE.Mesh(
      new THREE.TorusGeometry(0.175, 0.042, 8, 18),
      new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.8 })
    );
    hoodCollar.rotation.x = Math.PI / 2;
    hoodCollar.scale.set(1.05, 0.85, 1.0);
    hoodCollar.position.set(0, 0.305, -0.005);
    torso.add(hoodCollar);

    const stringMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.6 });
    const agletMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.8, roughness: 0.2 });
    for (const sx of [-0.055, 0.055]) {
      const dstring = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.16, 6), stringMat);
      dstring.position.set(sx, 0.19, 0.155);
      const aglet = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.028, 6), agletMat);
      aglet.position.set(sx, 0.10, 0.155);
      torso.add(dstring, aglet);
    }

    const strapMat = new THREE.MeshStandardMaterial({ color: 0x09090B, roughness: 0.85 });
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.042, 0.30), strapMat);
    strap.position.set(0, 0.04, 0.005);
    strap.rotation.z = 0.56;
    torso.add(strap);

    const pouch = new THREE.Mesh(
      new THREE.BoxGeometry(0.095, 0.14, 0.075),
      new THREE.MeshStandardMaterial({ color: 0xEA580C, roughness: 0.5 })
    );
    pouch.position.set(-0.275, -0.18, 0.035);
    torso.add(pouch);

    const watchBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.046, 0.042, 14),
      new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.7 })
    );
    watchBand.position.y = -0.185;
    const watchScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.042, 0.036, 0.014),
      new THREE.MeshStandardMaterial({ color: 0x06B6D4, emissive: 0x06B6D4, emissiveIntensity: 0.45 })
    );
    watchScreen.position.set(0, -0.185, 0.046);
    leftForearm.add(watchBand, watchScreen);
  }

  // Tool holder attached cleanly at right sculpted hand
  const toolHolder = new THREE.Group();
  toolHolder.position.set(0, -0.255, 0.035);
  rightForearmPivot.add(toolHolder);

  // If Warga with carryItem (Keranjang belanja atau tas jinjing)
  if (type === 'warga' && wargaConfig?.carryItem === 'basket') {
    const basketGroup = new THREE.Group();
    basketGroup.position.set(-0.02, -0.07, 0.02);
    const basketMat = new THREE.MeshStandardMaterial({ color: 0xB45309, roughness: 0.85 });
    const basketBody = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.10, 0.18, 10), basketMat);
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.014, 6, 12, Math.PI),
      basketMat
    );
    handle.position.y = 0.09;
    const veggies = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.085, 0),
      new THREE.MeshStandardMaterial({ color: 0x22C55E, roughness: 0.7 })
    );
    veggies.position.y = 0.075;
    basketGroup.add(basketBody, handle, veggies);
    toolHolder.add(basketGroup);
  } else if (type === 'warga' && wargaConfig?.carryItem === 'bag') {
    const bagMat = new THREE.MeshStandardMaterial({ color: 0x0F766E, roughness: 0.75 });
    const bagBody = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.21, 0.19), bagMat);
    bagBody.position.set(0.04, -0.09, 0);
    toolHolder.add(bagBody);
  }

  // If Senja: Pegang sekuntum tangkai bunga manis sederhana di tangan
  if (type === 'senja') {
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x16A34A, roughness: 0.6 });
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.22, 6), stemMat);
    stem.position.set(0, 0.05, 0.02);

    const flowerMat = new THREE.MeshStandardMaterial({ color: 0xFB923C, roughness: 0.5 });
    const flower = new THREE.Mesh(new THREE.DodecahedronGeometry(0.038, 0), flowerMat);
    flower.position.set(0, 0.16, 0.02);

    const flowerLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.01, 0.018), stemMat);
    flowerLeaf.position.set(0.018, 0.07, 0.02);
    flowerLeaf.rotation.z = 0.4;

    toolHolder.add(stem, flower, flowerLeaf);
  }

  // If Hana: Florist holding a vibrant flower bouquet
  if (type === 'hana') {
    const bouquetGroup = new THREE.Group();
    bouquetGroup.position.set(0.02, 0.04, 0.08);
    bouquetGroup.scale.set(0.78, 0.78, 0.78);

    const paperMat = new THREE.MeshStandardMaterial({ color: 0xB45309, roughness: 0.85 });
    const coneWrap = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.35, 12), paperMat);
    coneWrap.rotation.x = Math.PI;
    bouquetGroup.add(coneWrap);

    const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xFB7185, roughness: 0.5 });
    const ribbonBow = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 8, 12), ribbonMat);
    ribbonBow.position.set(0, -0.05, 0.11);
    bouquetGroup.add(ribbonBow);

    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x16A34A, roughness: 0.7 });
    const foliage = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), foliageMat);
    foliage.position.y = 0.17;
    foliage.scale.set(1.1, 0.8, 1.1);
    bouquetGroup.add(foliage);

    const roseMat = new THREE.MeshStandardMaterial({ color: 0xE11D48, roughness: 0.4 });
    const sunflowerMat = new THREE.MeshStandardMaterial({ color: 0xFACC15, roughness: 0.4 });
    const lavenderMat = new THREE.MeshStandardMaterial({ color: 0xA855F7, roughness: 0.5 });

    const r1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.048, 0), roseMat);
    r1.position.set(-0.055, 0.21, 0.04);
    const r2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.042, 0), roseMat);
    r2.position.set(0.065, 0.19, -0.02);
    const s1 = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.02, 8), sunflowerMat);
    s1.position.set(0.01, 0.23, 0.055);
    const l1 = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.095, 6), lavenderMat);
    l1.position.set(-0.02, 0.25, -0.045);

    bouquetGroup.add(r1, r2, s1, l1);
    toolHolder.add(bouquetGroup);
  }

  // 4. Articulated Sculpted Legs (Hip Pivot -> Thigh -> Knee Pivot -> Calf -> Sculpted Footwear flush at ground y = 0)
  const hipX = isSlimBody ? 0.125 : 0.145;
  const hipY = -0.31; // 1.15 - 0.31 = 0.84m hip joint
  const thighGeo = getLimbSegmentGeo(0.092, 0.074, 0.40);
  const calfGeo = getLimbSegmentGeo(0.072, 0.054, 0.36);

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-hipX, hipY, 0);
  const leftHipBall = new THREE.Mesh(new THREE.SphereGeometry(0.090, 12, 10), pantsMat);
  const leftThigh = new THREE.Mesh(thighGeo, pantsMat);
  leftThigh.castShadow = true;

  const leftKneePivot = new THREE.Group();
  leftKneePivot.position.set(0, -0.40, 0);
  const leftKneeBall = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), pantsMat);
  const leftCalf = new THREE.Mesh(calfGeo, pantsMat);
  leftCalf.castShadow = true;
  leftKneePivot.add(leftKneeBall, leftCalf);
  leftLegPivot.add(leftHipBall, leftThigh, leftKneePivot);
  torso.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(hipX, hipY, 0);
  const rightHipBall = new THREE.Mesh(new THREE.SphereGeometry(0.090, 12, 10), pantsMat);
  const rightThigh = new THREE.Mesh(thighGeo, pantsMat);
  rightThigh.castShadow = true;

  const rightKneePivot = new THREE.Group();
  rightKneePivot.position.set(0, -0.40, 0);
  const rightKneeBall = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), pantsMat);
  const rightCalf = new THREE.Mesh(calfGeo, pantsMat);
  rightCalf.castShadow = true;
  rightKneePivot.add(rightKneeBall, rightCalf);
  rightLegPivot.add(rightHipBall, rightThigh, rightKneePivot);
  torso.add(rightLegPivot);

  // Helper to attach matching sculpted footwear to both knee pivots (sole bottom at y = -0.44 => world y = 0)
  const attachCharacterFootwear = (
    style: 'boot' | 'sneaker' | 'dress' | 'selop' | 'flat',
    upperMat: THREE.Material,
    soleMat: THREE.Material,
    accentMat?: THREE.Material
  ) => {
    const leftShoe = createSculptedFootwear(style, upperMat, soleMat, skinMaterial, accentMat);
    const rightShoe = createSculptedFootwear(style, upperMat, soleMat, skinMaterial, accentMat);
    leftKneePivot.add(leftShoe);
    rightKneePivot.add(rightShoe);
  };

  if (type === 'sal') {
    const bootUpper = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.55 });
    const bootSole = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.4 });
    const emeraldAccent = new THREE.MeshStandardMaterial({ color: 0x10B981, roughness: 0.45 });
    attachCharacterFootwear('boot', bootUpper, bootSole, emeraldAccent);

    // 3D Utility cargo pockets on outer thighs
    const pocketMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.85 });
    const cargoL = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.14, 0.12), pocketMat);
    cargoL.position.set(-0.088, -0.22, 0);
    leftThigh.add(cargoL);
    const cargoR = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.14, 0.12), pocketMat);
    cargoR.position.set(0.088, -0.22, 0);
    rightThigh.add(cargoR);
  } else if (type === 'anindya') {
    const bootUpper = new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.52 });
    const bootSole = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.78 });
    attachCharacterFootwear('boot', bootUpper, bootSole);
  } else if (type === 'bas') {
    const sneakerUpper = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.5 });
    const sneakerSole = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.35 });
    const orangeAccent = new THREE.MeshStandardMaterial({ color: 0xEA580C, roughness: 0.4 });
    attachCharacterFootwear('sneaker', sneakerUpper, sneakerSole, orangeAccent);

    // 3D Cargo flap pockets with orange pull tabs on outer thighs
    const cargoPocketMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.8 });
    const cargoL = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.14, 0.12), cargoPocketMat);
    cargoL.position.set(-0.088, -0.22, 0);
    const tabL = new THREE.Mesh(new THREE.BoxGeometry(0.040, 0.025, 0.06), orangeAccent);
    tabL.position.set(-0.088, -0.16, 0);
    leftThigh.add(cargoL, tabL);

    const cargoR = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.14, 0.12), cargoPocketMat);
    cargoR.position.set(0.088, -0.22, 0);
    const tabR = new THREE.Mesh(new THREE.BoxGeometry(0.040, 0.025, 0.06), orangeAccent);
    tabR.position.set(0.088, -0.16, 0);
    rightThigh.add(cargoR, tabR);
  } else if (type === 'ustadz') {
    const selopMat = new THREE.MeshStandardMaterial({ color: 0x451A03, roughness: 0.62 });
    const soleMat = new THREE.MeshStandardMaterial({ color: 0x290E02, roughness: 0.78 });
    attachCharacterFootwear('selop', selopMat, soleMat);
  } else if (type === 'bu_tejo') {
    const slipMat = new THREE.MeshStandardMaterial({ color: 0x9333EA, roughness: 0.6 });
    const soleMat = new THREE.MeshStandardMaterial({ color: 0x4C1D95, roughness: 0.75 });
    attachCharacterFootwear('selop', slipMat, soleMat);
  } else if (type === 'pak_rt') {
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x09090B, roughness: 0.3, metalness: 0.18 });
    const soleMat = new THREE.MeshStandardMaterial({ color: 0x18181B, roughness: 0.6 });
    attachCharacterFootwear('dress', shoeMat, soleMat);
  } else if (type === 'hana') {
    const bootMat = new THREE.MeshStandardMaterial({ color: 0x451A03, roughness: 0.5 });
    const soleMat = new THREE.MeshStandardMaterial({ color: 0x1C1917, roughness: 0.75 });
    const buckleAccent = new THREE.MeshStandardMaterial({ color: 0xFBBF24, roughness: 0.35 });
    attachCharacterFootwear('boot', bootMat, soleMat, buckleAccent);
  } else if (type === 'senja') {
    const pocketMat = new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.8 });
    const cuffMat = new THREE.MeshStandardMaterial({ color: 0xB45309, roughness: 0.7 });
    const buttonMat = new THREE.MeshStandardMaterial({ color: 0xFBBF24, roughness: 0.3 });

    const leftPocket = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.13, 0.11), pocketMat);
    leftPocket.position.set(-0.084, -0.18, 0.01);
    leftThigh.add(leftPocket);
    const rightPocket = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.13, 0.11), pocketMat);
    rightPocket.position.set(0.084, -0.18, 0.01);
    rightThigh.add(rightPocket);

    const leftBtn = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.024, 0.024), buttonMat);
    leftBtn.position.set(-0.096, -0.13, 0.01);
    leftThigh.add(leftBtn);
    const rightBtn = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.024, 0.024), buttonMat);
    rightBtn.position.set(0.096, -0.13, 0.01);
    rightThigh.add(rightBtn);

    const leftCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.064, 0.048, 14), cuffMat);
    leftCuff.position.y = -0.32;
    leftKneePivot.add(leftCuff);
    const rightCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.064, 0.048, 14), cuffMat);
    rightCuff.position.y = -0.32;
    rightKneePivot.add(rightCuff);

    const whiteUpper = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.42 });
    const whiteSole = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, roughness: 0.55 });
    attachCharacterFootwear('sneaker', whiteUpper, whiteSole);
  } else if (type === 'raim') {
    const canvasUpper = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.5 });
    const rubberSole = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.4 });
    attachCharacterFootwear('sneaker', canvasUpper, rubberSole, rubberSole);

    // Attach Acoustic Guitar across lap and torso
    const guitar = createAcousticGuitar();
    guitar.position.set(0.08, -0.02, 0.24);
    guitar.rotation.set(0.2, 0.15, -0.75);
    guitar.scale.set(0.82, 0.82, 0.82);
    torso.add(guitar);

    // Initial sitting pose with articulated bent knees
    leftLegPivot.rotation.x = -Math.PI / 2 + 0.12;
    rightLegPivot.rotation.x = -Math.PI / 2 + 0.12;
    leftLegPivot.rotation.z = 0.06;
    rightLegPivot.rotation.z = -0.06;
    leftKneePivot.rotation.x = 1.35;
    rightKneePivot.rotation.x = 1.35;
    torso.position.y = 0.44;
    torso.rotation.x = 0.08;

    leftArmPivot.rotation.x = -0.82;
    leftArmPivot.rotation.y = 0.48;
    leftArmPivot.rotation.z = -0.18;
    leftForearmPivot.rotation.x = -0.58;

    rightArmPivot.rotation.x = -0.86;
    rightArmPivot.rotation.y = -0.22;
    rightArmPivot.rotation.z = -0.10;
    rightForearmPivot.rotation.x = -0.62;
  } else if (type === 'warga') {
    if (inferredWargaOutfit === 'kebun_flanel') {
      const bootMat = new THREE.MeshStandardMaterial({ color: 0x451A03, roughness: 0.85 });
      const soleMat = new THREE.MeshStandardMaterial({ color: 0x1C1917, roughness: 0.9 });
      attachCharacterFootwear('boot', bootMat, soleMat);
    } else if (inferredWargaOutfit === 'jaket_karang_taruna' || inferredWargaOutfit === 'kaos_komunitas') {
      const upperColor = inferredWargaOutfit === 'jaket_karang_taruna' ? 0x1D4ED8 : 0xEA580C;
      const upperMat = new THREE.MeshStandardMaterial({ color: upperColor, roughness: 0.55 });
      const soleMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.4 });
      attachCharacterFootwear('sneaker', upperMat, soleMat);
    } else if (inferredWargaOutfit === 'baju_koko_sarung') {
      const selopMat = new THREE.MeshStandardMaterial({ color: 0x451A03, roughness: 0.65 });
      const soleMat = new THREE.MeshStandardMaterial({ color: 0x290E02, roughness: 0.75 });
      attachCharacterFootwear('selop', selopMat, soleMat);
    } else {
      const flatColor = inferredWargaOutfit === 'batik_gamis' ? 0x1C1917 : 0xBE185D;
      const flatMat = new THREE.MeshStandardMaterial({ color: flatColor, roughness: 0.55 });
      const soleMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.75 });
      attachCharacterFootwear('flat', flatMat, soleMat);
    }
  }

  // If Kunti: sculpted flowing white robe covering legs
  if (type === 'kunti') {
    const dressGeo = new THREE.CylinderGeometry(0.16, 0.34, 1.08, 16);
    const dressMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.9 });
    const dress = new THREE.Mesh(dressGeo, dressMat);
    dress.position.y = -0.52;
    dress.castShadow = true;
    torso.add(dress);
    leftLegPivot.visible = false;
    rightLegPivot.visible = false;
  }

  // 5. Sculpted Sarung Wrap Mesh (keeps footwear visible cleanly beneath sarung hem!)
  const sarungTex = createSarungTexture();
  sarungTex.colorSpace = THREE.SRGBColorSpace;
  const sarungMat = new THREE.MeshStandardMaterial({
    map: sarungTex,
    roughness: 0.88,
  });
  const sarungMesh = new THREE.Mesh(getSculptedSarungGeo(), sarungMat);
  sarungMesh.position.set(0, hipY, 0);
  sarungMesh.castShadow = true;
  sarungMesh.receiveShadow = true;
  sarungMesh.visible = type === 'ustadz';
  torso.add(sarungMesh);

  let isWearingSarung = type === 'ustadz';

  const setWearingSarung = (wearing: boolean) => {
    isWearingSarung = wearing;
    sarungMesh.visible = wearing;
    if (type !== 'kunti') {
      leftHipBall.visible = !wearing;
      leftThigh.visible = !wearing;
      leftKneeBall.visible = !wearing;
      leftCalf.visible = !wearing;
      rightHipBall.visible = !wearing;
      rightThigh.visible = !wearing;
      rightKneeBall.visible = !wearing;
      rightCalf.visible = !wearing;
    }
  };

  if (type === 'ustadz') {
    setWearingSarung(true);
  }

  // Tool meshes container
  let currentToolMesh: THREE.Object3D | null = null;
  let currentToolType: 'none' | 'scoop' | 'net' | 'rod' | 'clipboard' | 'quran' | 'ladle' = 'none';

  const setHeldTool = (
    toolType: 'none' | 'scoop' | 'net' | 'rod' | 'clipboard' | 'quran' | 'ladle',
    rodColor: string = '#8B5A2B'
  ) => {
    currentToolType = toolType;
    if (currentToolMesh) {
      toolHolder.remove(currentToolMesh);
      currentToolMesh = null;
    }

    if (toolType === 'none') return;

    const group = new THREE.Group();

    if (toolType === 'scoop') {
      const handleGeo = new THREE.CylinderGeometry(0.016, 0.016, 1.05, 8);
      const handleMat = new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.7 });
      const handle = new THREE.Mesh(handleGeo, handleMat);
      handle.rotation.x = Math.PI / 2;
      handle.position.z = 0.42;

      const rimGeo = new THREE.TorusGeometry(0.16, 0.016, 6, 14);
      const rimMat = new THREE.MeshStandardMaterial({ color: 0x94A3B8, metalness: 0.6 });
      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.position.z = 0.94;

      const netGeo = new THREE.ConeGeometry(0.16, 0.26, 8);
      const netMat = new THREE.MeshStandardMaterial({ color: 0x38BDF8, wireframe: true });
      const net = new THREE.Mesh(netGeo, netMat);
      net.rotation.x = -Math.PI / 2;
      net.position.z = 1.06;

      group.add(handle, rim, net);
    } else if (toolType === 'ladle') {
      const handleGeo = new THREE.CylinderGeometry(0.012, 0.015, 0.36, 8);
      const woodMat = new THREE.MeshStandardMaterial({ color: 0xD97706, roughness: 0.7 });
      const handle = new THREE.Mesh(handleGeo, woodMat);
      handle.rotation.x = Math.PI / 2;
      handle.position.z = 0.16;

      const scoopHead = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.015, 0.16), woodMat);
      scoopHead.position.z = 0.34;
      group.add(handle, scoopHead);
    } else if (toolType === 'net') {
      const handleGeo = new THREE.CylinderGeometry(0.018, 0.018, 1.05, 8);
      const handleMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.65 });
      const handle = new THREE.Mesh(handleGeo, handleMat);
      handle.rotation.x = Math.PI / 2;
      handle.position.z = 0.40;

      const rimGeo = new THREE.TorusGeometry(0.21, 0.018, 6, 16);
      const rimMat = new THREE.MeshStandardMaterial({ color: 0xEF4444, metalness: 0.8 });
      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.position.z = 0.92;

      const netGeo = new THREE.ConeGeometry(0.21, 0.34, 8);
      const netMat = new THREE.MeshStandardMaterial({ color: 0xF87171, wireframe: true });
      const net = new THREE.Mesh(netGeo, netMat);
      net.rotation.x = -Math.PI / 2;
      net.position.z = 1.08;

      group.add(handle, rim, net);
    } else if (toolType === 'rod') {
      const rodPole = new THREE.CylinderGeometry(0.010, 0.022, 1.55, 8);
      const rodMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(rodColor), roughness: 0.4 });
      const pole = new THREE.Mesh(rodPole, rodMat);
      pole.rotation.x = Math.PI / 3;
      pole.position.set(0, 0.28, 0.56);

      const reelGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.06, 12);
      const reelMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, metalness: 0.7 });
      const reel = new THREE.Mesh(reelGeo, reelMat);
      reel.rotation.z = Math.PI / 2;
      reel.position.set(0.04, -0.02, 0.14);

      const lineGeo = new THREE.CylinderGeometry(0.0025, 0.0025, 0.88, 4);
      const lineMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF });
      const line = new THREE.Mesh(lineGeo, lineMat);
      line.position.set(0, -0.15, 1.18);

      group.add(pole, reel, line);
    } else if (toolType === 'clipboard') {
      const boardGeo = new THREE.BoxGeometry(0.24, 0.32, 0.018);
      const boardMat = new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.7 });
      const board = new THREE.Mesh(boardGeo, boardMat);

      const clipGeo = new THREE.BoxGeometry(0.11, 0.036, 0.028);
      const clipMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.85, roughness: 0.2 });
      const clip = new THREE.Mesh(clipGeo, clipMat);
      clip.position.set(0, 0.14, 0.014);

      const paperCanvas = document.createElement('canvas');
      paperCanvas.width = 128;
      paperCanvas.height = 180;
      const pctx = paperCanvas.getContext('2d')!;
      pctx.fillStyle = '#F8FAFC';
      pctx.fillRect(0, 0, 128, 180);
      pctx.fillStyle = '#1E3A8A';
      pctx.font = 'bold 12px sans-serif';
      pctx.fillText('AGENDA RT 04', 12, 22);
      pctx.fillStyle = '#059669';
      pctx.font = 'bold 10px sans-serif';
      pctx.fillText('PATROLI SUNGAI', 12, 38);
      pctx.fillStyle = '#94A3B8';
      for (let ly = 52; ly < 170; ly += 14) {
        pctx.fillRect(12, ly, 104, 2);
      }
      const paperTexture = new THREE.CanvasTexture(paperCanvas);
      paperTexture.colorSpace = THREE.SRGBColorSpace;
      const paperGeo = new THREE.PlaneGeometry(0.20, 0.27);
      const paperMat = new THREE.MeshStandardMaterial({ map: paperTexture, roughness: 0.9 });
      const paper = new THREE.Mesh(paperGeo, paperMat);
      paper.position.set(0, -0.01, 0.011);

      const penGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.18, 6);
      const penMat = new THREE.MeshStandardMaterial({ color: 0x0F172A });
      const pen = new THREE.Mesh(penGeo, penMat);
      pen.position.set(0.10, 0, 0.015);

      group.add(board, clip, paper, pen);
      group.rotation.x = Math.PI / 3;
      group.position.set(-0.04, 0.16, 0.16);
    } else if (toolType === 'quran') {
      const quranCanvas = document.createElement('canvas');
      quranCanvas.width = 128;
      quranCanvas.height = 160;
      const qctx = quranCanvas.getContext('2d')!;
      qctx.fillStyle = '#064E3B';
      qctx.fillRect(0, 0, 128, 160);
      qctx.strokeStyle = '#F59E0B';
      qctx.lineWidth = 6;
      qctx.strokeRect(6, 6, 116, 148);
      qctx.fillStyle = '#FACC15';
      qctx.beginPath();
      qctx.arc(64, 80, 24, 0, Math.PI * 2);
      qctx.fill();
      qctx.fillStyle = '#064E3B';
      qctx.font = 'bold 15px sans-serif';
      qctx.textAlign = 'center';
      qctx.textBaseline = 'middle';
      qctx.fillText('القرآن', 64, 80);

      const quranTex = new THREE.CanvasTexture(quranCanvas);
      quranTex.colorSpace = THREE.SRGBColorSpace;
      const coverMat = new THREE.MeshStandardMaterial({ map: quranTex, roughness: 0.5 });
      const pagesMat = new THREE.MeshStandardMaterial({ color: 0xFEF9C3, roughness: 0.8 });

      const bookGeo = new THREE.BoxGeometry(0.21, 0.28, 0.055);
      const book = new THREE.Mesh(bookGeo, coverMat);
      book.rotation.x = Math.PI / 4;
      book.rotation.y = -Math.PI / 8;
      book.position.set(-0.04, 0.14, 0.18);

      const pages = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.255, 0.042), pagesMat);
      pages.position.set(0, 0, 0.008);
      book.add(pages);

      group.add(book);
    }

    currentToolMesh = group;
    toolHolder.add(group);
  };

  // If Pak RT: equip official clipboard automatically
  if (type === 'pak_rt') {
    setHeldTool('clipboard');
  }

  // Smooth Continuous Articulated Humanoid Animation State
  let lastAnimTime = -1;
  let walkPhase = 0;
  let moveBlend = 0;
  let runBlend = 0;
  let jumpBlend = 0;
  let cleanBlend = 0;
  let fishBlend = 0;

  const updateAnimation = (
    time: number,
    isMoving: boolean,
    speedMultiplier: number = 1,
    isFishing: boolean = false,
    isCleaning: boolean = false,
    isJumping: boolean = false,
    wudhuStep?: number
  ) => {
    const dt = lastAnimTime < 0 ? 0.016 : Math.min(0.05, Math.max(0.001, time - lastAnimTime));
    lastAnimTime = time;

    if (type === 'kunti') {
      root.position.y = Math.sin(time * 2.4) * 0.22;
      torso.rotation.z = dampVal(torso.rotation.z, Math.sin(time * 1.4) * 0.05, 6, dt);
      torso.rotation.x = dampVal(torso.rotation.x, 0.06 + Math.sin(time * 1.8) * 0.03, 6, dt);
      leftArmPivot.rotation.x = dampVal(leftArmPivot.rotation.x, -0.35 + Math.sin(time * 2.1) * 0.08, 6, dt);
      rightArmPivot.rotation.x = dampVal(rightArmPivot.rotation.x, -0.35 + Math.cos(time * 2.1) * 0.08, 6, dt);
      leftForearmPivot.rotation.x = dampVal(leftForearmPivot.rotation.x, -0.25, 6, dt);
      rightForearmPivot.rotation.x = dampVal(rightForearmPivot.rotation.x, -0.25, 6, dt);
      return;
    }

    if (wudhuStep && wudhuStep > 0) {
      let tTorsoY = torsoBaseY - 0.12;
      let tTorsoRx = 0.15;
      let tHeadRx = 0.12;
      let tLArmX = -0.7;
      let tLArmY = 0.2;
      let tLArmZ = 0.05;
      let tLForeX = -0.65;
      let tRArmX = -0.7;
      let tRArmY = -0.2;
      let tRArmZ = -0.05;
      let tRForeX = -0.65;

      if (wudhuStep === 1) {
        const wash = Math.sin(time * 10);
        tTorsoY = torsoBaseY - 0.10;
        tTorsoRx = 0.20;
        tHeadRx = 0.24;
        tLArmX = -0.72 + wash * 0.14;
        tLArmY = 0.30;
        tLForeX = -0.78;
        tRArmX = -0.72 - wash * 0.14;
        tRArmY = -0.30;
        tRForeX = -0.78;
      } else if (wudhuStep === 2) {
        const gargle = Math.sin(time * 7);
        tTorsoY = torsoBaseY - 0.07;
        tTorsoRx = 0.10;
        tHeadRx = -0.14 + gargle * 0.08;
        tRArmX = -1.05 + gargle * 0.14;
        tRArmY = -0.28;
        tRForeX = -1.05;
        tLArmX = -0.45;
        tLArmY = 0.15;
        tLForeX = -0.55;
      } else if (wudhuStep === 3) {
        const nose = Math.sin(time * 7);
        tTorsoY = torsoBaseY - 0.07;
        tTorsoRx = 0.10;
        tHeadRx = 0.08;
        tRArmX = -1.12 + nose * 0.12;
        tRArmY = -0.22;
        tRForeX = -1.10;
        tLArmX = -0.45;
        tLForeX = -0.55;
      } else if (wudhuStep === 4) {
        const face = Math.sin(time * 6);
        tTorsoY = torsoBaseY - 0.05;
        tTorsoRx = 0.08;
        tHeadRx = 0.12;
        tLArmX = -1.15 + face * 0.18;
        tLArmY = 0.18;
        tLForeX = -1.05;
        tRArmX = -1.15 + face * 0.18;
        tRArmY = -0.18;
        tRForeX = -1.05;
      } else if (wudhuStep === 5) {
        const armCycle = Math.sin(time * 6);
        tTorsoY = torsoBaseY - 0.07;
        tTorsoRx = 0.16;
        if (armCycle > 0) {
          tRArmX = -0.75;
          tRForeX = -0.68;
          tLArmX = -0.92 + Math.sin(time * 12) * 0.18;
          tLArmY = -0.25;
          tLForeX = -0.85;
        } else {
          tLArmX = -0.75;
          tLForeX = -0.68;
          tRArmX = -0.92 + Math.sin(time * 12) * 0.18;
          tRArmY = 0.25;
          tRForeX = -0.85;
        }
      } else if (wudhuStep === 6) {
        const headSwipe = Math.sin(time * 5);
        tTorsoY = torsoBaseY - 0.02;
        tTorsoRx = 0.04;
        tHeadRx = 0.08;
        tLArmX = -1.35 + headSwipe * 0.14;
        tLArmY = 0.10;
        tLForeX = -1.12;
        tRArmX = -1.35 + headSwipe * 0.14;
        tRArmY = -0.10;
        tRForeX = -1.12;
      } else if (wudhuStep === 7) {
        const earSwipe = Math.sin(time * 5);
        tTorsoY = torsoBaseY - 0.02;
        tTorsoRx = 0;
        tLArmX = -1.18 + earSwipe * 0.08;
        tLArmZ = 0.36;
        tLForeX = -1.08;
        tRArmX = -1.18 + earSwipe * 0.08;
        tRArmZ = -0.36;
        tRForeX = -1.08;
      } else if (wudhuStep === 8) {
        const feetCycle = Math.sin(time * 7);
        tTorsoY = torsoBaseY - 0.16;
        tTorsoRx = 0.50;
        tHeadRx = 0.40;
        tLArmX = -0.55 + feetCycle * 0.16;
        tLForeX = -0.45;
        tRArmX = -0.55 - feetCycle * 0.16;
        tRForeX = -0.45;
      } else if (wudhuStep === 9) {
        const pray = Math.sin(time * 2) * 0.03;
        tTorsoY = torsoBaseY;
        tTorsoRx = 0;
        tHeadRx = -0.20;
        tLArmX = -0.82 + pray;
        tLArmY = 0.34;
        tLArmZ = -0.10;
        tLForeX = -0.78;
        tRArmX = -0.82 + pray;
        tRArmY = -0.34;
        tRArmZ = 0.10;
        tRForeX = -0.78;
      }

      torso.position.y = dampVal(torso.position.y, tTorsoY, 12, dt);
      torso.rotation.x = dampVal(torso.rotation.x, tTorsoRx, 12, dt);
      head.rotation.x = dampVal(head.rotation.x, tHeadRx, 12, dt);
      leftArmPivot.rotation.x = dampVal(leftArmPivot.rotation.x, tLArmX, 14, dt);
      leftArmPivot.rotation.y = dampVal(leftArmPivot.rotation.y, tLArmY, 14, dt);
      leftArmPivot.rotation.z = dampVal(leftArmPivot.rotation.z, tLArmZ, 14, dt);
      leftForearmPivot.rotation.x = dampVal(leftForearmPivot.rotation.x, tLForeX, 14, dt);
      rightArmPivot.rotation.x = dampVal(rightArmPivot.rotation.x, tRArmX, 14, dt);
      rightArmPivot.rotation.y = dampVal(rightArmPivot.rotation.y, tRArmY, 14, dt);
      rightArmPivot.rotation.z = dampVal(rightArmPivot.rotation.z, tRArmZ, 14, dt);
      rightForearmPivot.rotation.x = dampVal(rightForearmPivot.rotation.x, tRForeX, 14, dt);
      leftLegPivot.rotation.x = dampVal(leftLegPivot.rotation.x, -0.08, 10, dt);
      rightLegPivot.rotation.x = dampVal(rightLegPivot.rotation.x, -0.08, 10, dt);
      leftKneePivot.rotation.x = dampVal(leftKneePivot.rotation.x, wudhuStep === 8 ? 0.35 : 0.14, 10, dt);
      rightKneePivot.rotation.x = dampVal(rightKneePivot.rotation.x, wudhuStep === 8 ? 0.35 : 0.14, 10, dt);
      return;
    }

    if (type === 'pak_rt') {
      const breath = Math.sin(time * 1.8) * 0.014;
      torso.position.y = dampVal(torso.position.y, torsoBaseY + breath, 8, dt);
      torso.rotation.x = dampVal(torso.rotation.x, 0.02, 8, dt);

      rightArmPivot.rotation.x = dampVal(rightArmPivot.rotation.x, -0.52 + Math.sin(time * 1.2) * 0.03, 10, dt);
      rightArmPivot.rotation.y = dampVal(rightArmPivot.rotation.y, -0.26, 10, dt);
      rightArmPivot.rotation.z = dampVal(rightArmPivot.rotation.z, -0.10, 10, dt);
      rightForearmPivot.rotation.x = dampVal(rightForearmPivot.rotation.x, -0.78, 10, dt);

      leftArmPivot.rotation.x = dampVal(leftArmPivot.rotation.x, 0.06 + Math.sin(time * 1.8) * 0.04, 10, dt);
      leftArmPivot.rotation.z = dampVal(leftArmPivot.rotation.z, 0.10, 10, dt);
      leftForearmPivot.rotation.x = dampVal(leftForearmPivot.rotation.x, -0.16, 10, dt);

      head.rotation.y = dampVal(head.rotation.y, Math.sin(time * 0.7) * 0.12, 8, dt);
      head.rotation.x = dampVal(head.rotation.x, 0.06 + Math.sin(time * 1.1) * 0.03, 8, dt);
      return;
    }

    if (type === 'senja') {
      const breath = Math.sin(time * 1.6) * 0.012;
      torso.position.y = dampVal(torso.position.y, torsoBaseY + breath, 8, dt);
      torso.rotation.y = dampVal(torso.rotation.y, Math.sin(time * 0.5) * 0.04, 6, dt);

      leftArmPivot.rotation.x = dampVal(leftArmPivot.rotation.x, 0.06 + Math.sin(time * 1.2) * 0.03, 8, dt);
      leftArmPivot.rotation.z = dampVal(leftArmPivot.rotation.z, 0.10, 8, dt);
      leftForearmPivot.rotation.x = dampVal(leftForearmPivot.rotation.x, -0.18, 8, dt);

      rightArmPivot.rotation.x = dampVal(rightArmPivot.rotation.x, -0.22 + Math.sin(time * 1.2) * 0.03, 8, dt);
      rightArmPivot.rotation.z = dampVal(rightArmPivot.rotation.z, -0.12, 8, dt);
      rightForearmPivot.rotation.x = dampVal(rightForearmPivot.rotation.x, -0.45, 8, dt);

      head.rotation.y = dampVal(head.rotation.y, Math.sin(time * 0.6) * 0.16, 7, dt);
      head.rotation.z = dampVal(head.rotation.z, Math.sin(time * 0.4) * 0.04, 7, dt);
      return;
    }

    if (type === 'raim') {
      const strum = Math.sin(time * 5.5);
      const groove = Math.sin(time * 2.75);

      torso.position.y = dampVal(torso.position.y, 0.44 + Math.sin(time * 2) * 0.010, 10, dt);
      leftLegPivot.rotation.x = -Math.PI / 2 + 0.12;
      rightLegPivot.rotation.x = -Math.PI / 2 + 0.12;
      leftKneePivot.rotation.x = 1.35;
      rightKneePivot.rotation.x = 1.35;

      rightArmPivot.rotation.x = -0.86 + strum * 0.10;
      rightArmPivot.rotation.z = -0.10 + Math.cos(time * 5.5) * 0.05;
      rightForearmPivot.rotation.x = -0.62 + strum * 0.16;

      leftArmPivot.rotation.y = 0.48 + Math.sin(time * 2.0) * 0.04;
      leftForearmPivot.rotation.x = -0.58 + Math.sin(time * 2.0) * 0.03;

      head.rotation.x = 0.07 + groove * 0.06;
      head.rotation.y = -0.16 + Math.sin(time * 1.5) * 0.05;
      torso.rotation.z = groove * 0.02;
      return;
    }

    // Continuous smooth blend weights for standing / locomotion / actions
    const targetRun = isMoving && speedMultiplier > 1.2 ? 1 : 0;
    moveBlend = dampVal(moveBlend, isMoving ? 1 : 0, 12, dt);
    runBlend = dampVal(runBlend, targetRun, 8, dt);
    jumpBlend = dampVal(jumpBlend, isJumping ? 1 : 0, 16, dt);
    cleanBlend = dampVal(cleanBlend, isCleaning ? 1 : 0, 14, dt);
    fishBlend = dampVal(fishBlend, isFishing ? 1 : 0, 10, dt);

    // Continuous phase accumulator prevents cycle jumps when toggling sprint or stopping
    const strideRate = (6.8 + runBlend * 3.8) * Math.max(0.55, speedMultiplier * 0.72);
    walkPhase += dt * strideRate * moveBlend;

    const swing = Math.sin(walkPhase);
    const cosPhase = Math.cos(walkPhase);
    const legGain = isWearingSarung ? 0.24 : 1.0;

    // 1. Idle baseline
    const breath = Math.sin(time * 1.8) * 0.012;
    const microSway = Math.sin(time * 0.55) * 0.018;
    let targetTorsoY = torsoBaseY + breath;
    let targetTorsoRx = 0.0;
    let targetTorsoRy = microSway;
    let targetTorsoRz = Math.cos(time * 0.55) * 0.01;
    let targetHeadRx = 0.015 + Math.sin(time * 0.75) * 0.02;
    let targetHeadRy = Math.sin(time * 0.4) * 0.08;

    let targetLLegX = 0;
    let targetRLegX = 0;
    let targetLKneeX = 0.04;
    let targetRKneeX = 0.04;

    let targetLArmX = 0.03 + breath * 0.5;
    let targetRArmX = currentToolType !== 'none' ? -0.32 + breath * 0.4 : 0.03 + breath * 0.5;
    let targetLArmY = 0;
    let targetRArmY = currentToolType !== 'none' ? -0.10 : 0;
    let targetLArmZ = 0.07 + Math.sin(time * 1.8) * 0.01;
    let targetRArmZ = -0.07 - Math.sin(time * 1.8) * 0.01;
    let targetLForeX = -0.16;
    let targetRForeX = currentToolType !== 'none' ? -0.52 : -0.16;

    // 2. Blend in articulated walk / run stride
    if (moveBlend > 0.005) {
      const strideAmp = (0.56 + runBlend * 0.26) * legGain;
      const armAmp = 0.48 + runBlend * 0.26;
      const strideBob = (Math.abs(cosPhase) * (0.038 + runBlend * 0.026)) - 0.014;
      const hipSway = cosPhase * 0.025 * (1 - runBlend * 0.35);

      const wLLegX = -swing * strideAmp;
      const wRLegX = swing * strideAmp;
      // Natural knee bend rises when foot passes forward/behind (heel-toe recovery)
      const wLKneeX = (Math.max(0, -swing) * 0.78 + Math.max(0, cosPhase) * 0.30 + 0.08) * legGain;
      const wRKneeX = (Math.max(0, swing) * 0.78 + Math.max(0, -cosPhase) * 0.30 + 0.08) * legGain;

      const wLArmX = swing * armAmp;
      const wRArmX = currentToolType !== 'none' ? -0.34 - swing * (armAmp * 0.35) : -swing * armAmp;
      const wLForeX = -0.22 - Math.max(0, -swing) * 0.34 - runBlend * 0.45;
      const wRForeX =
        currentToolType !== 'none'
          ? -0.54 - runBlend * 0.14
          : -0.22 - Math.max(0, swing) * 0.34 - runBlend * 0.45;

      targetTorsoY = THREE.MathUtils.lerp(targetTorsoY, torsoBaseY + strideBob, moveBlend);
      targetTorsoRx = THREE.MathUtils.lerp(targetTorsoRx, 0.05 + runBlend * 0.11, moveBlend);
      targetTorsoRy = THREE.MathUtils.lerp(targetTorsoRy, -swing * 0.07, moveBlend);
      targetTorsoRz = THREE.MathUtils.lerp(targetTorsoRz, hipSway, moveBlend);
      targetHeadRx = THREE.MathUtils.lerp(targetHeadRx, -0.02 + Math.sin(walkPhase * 2) * 0.02, moveBlend);
      targetHeadRy = THREE.MathUtils.lerp(targetHeadRy, swing * 0.03, moveBlend);

      targetLLegX = THREE.MathUtils.lerp(targetLLegX, wLLegX, moveBlend);
      targetRLegX = THREE.MathUtils.lerp(targetRLegX, wRLegX, moveBlend);
      targetLKneeX = THREE.MathUtils.lerp(targetLKneeX, wLKneeX, moveBlend);
      targetRKneeX = THREE.MathUtils.lerp(targetRKneeX, wRKneeX, moveBlend);

      targetLArmX = THREE.MathUtils.lerp(targetLArmX, wLArmX, moveBlend);
      targetRArmX = THREE.MathUtils.lerp(targetRArmX, wRArmX, moveBlend);
      targetLForeX = THREE.MathUtils.lerp(targetLForeX, wLForeX, moveBlend);
      targetRForeX = THREE.MathUtils.lerp(targetRForeX, wRForeX, moveBlend);
    }

    // 3. Blend in fishing posture
    if (fishBlend > 0.005) {
      targetTorsoRx = THREE.MathUtils.lerp(targetTorsoRx, 0.06, fishBlend);
      targetRArmX = THREE.MathUtils.lerp(targetRArmX, -0.72 + Math.sin(time * 2) * 0.04, fishBlend);
      targetRArmY = THREE.MathUtils.lerp(targetRArmY, -0.18, fishBlend);
      targetRArmZ = THREE.MathUtils.lerp(targetRArmZ, -0.08, fishBlend);
      targetRForeX = THREE.MathUtils.lerp(targetRForeX, -0.58, fishBlend);
      targetLArmX = THREE.MathUtils.lerp(targetLArmX, -0.35 + Math.sin(time * 2) * 0.02, fishBlend);
      targetLForeX = THREE.MathUtils.lerp(targetLForeX, -0.45, fishBlend);
      targetLLegX = THREE.MathUtils.lerp(targetLLegX, -0.08, fishBlend);
      targetRLegX = THREE.MathUtils.lerp(targetRLegX, 0.08, fishBlend);
      targetLKneeX = THREE.MathUtils.lerp(targetLKneeX, 0.14, fishBlend);
      targetRKneeX = THREE.MathUtils.lerp(targetRKneeX, 0.14, fishBlend);
    }

    // 4. Blend in cleaning / scooping sweep
    if (cleanBlend > 0.005) {
      const sweep = Math.sin(time * 8.5);
      targetTorsoRx = THREE.MathUtils.lerp(targetTorsoRx, 0.24 + sweep * 0.09, cleanBlend);
      targetRArmX = THREE.MathUtils.lerp(targetRArmX, -0.82 + sweep * 0.42, cleanBlend);
      targetRArmZ = THREE.MathUtils.lerp(targetRArmZ, -0.16, cleanBlend);
      targetRForeX = THREE.MathUtils.lerp(targetRForeX, -0.52 + sweep * 0.18, cleanBlend);
      targetLArmX = THREE.MathUtils.lerp(targetLArmX, -0.58 + sweep * 0.25, cleanBlend);
      targetLForeX = THREE.MathUtils.lerp(targetLForeX, -0.48, cleanBlend);
    }

    // 5. Blend in athletic jump tuck
    if (jumpBlend > 0.005) {
      targetTorsoRx = THREE.MathUtils.lerp(targetTorsoRx, 0.11, jumpBlend);
      targetLLegX = THREE.MathUtils.lerp(targetLLegX, -0.48, jumpBlend);
      targetRLegX = THREE.MathUtils.lerp(targetRLegX, -0.32, jumpBlend);
      targetLKneeX = THREE.MathUtils.lerp(targetLKneeX, 0.85, jumpBlend);
      targetRKneeX = THREE.MathUtils.lerp(targetRKneeX, 0.65, jumpBlend);
      targetLArmX = THREE.MathUtils.lerp(targetLArmX, -0.55, jumpBlend);
      targetRArmX = THREE.MathUtils.lerp(targetRArmX, -0.55, jumpBlend);
      targetLArmZ = THREE.MathUtils.lerp(targetLArmZ, 0.28, jumpBlend);
      targetRArmZ = THREE.MathUtils.lerp(targetRArmZ, -0.28, jumpBlend);
      targetLForeX = THREE.MathUtils.lerp(targetLForeX, -0.45, jumpBlend);
      targetRForeX = THREE.MathUtils.lerp(targetRForeX, -0.45, jumpBlend);
    }

    // Apply exponential damping to every joint for silky-smooth organic motion
    const jRate = 18;
    torso.position.y = dampVal(torso.position.y, targetTorsoY, jRate, dt);
    torso.rotation.x = dampVal(torso.rotation.x, targetTorsoRx, jRate, dt);
    torso.rotation.y = dampVal(torso.rotation.y, targetTorsoRy, jRate, dt);
    torso.rotation.z = dampVal(torso.rotation.z, targetTorsoRz, jRate, dt);

    head.rotation.x = dampVal(head.rotation.x, targetHeadRx, jRate, dt);
    head.rotation.y = dampVal(head.rotation.y, targetHeadRy, jRate, dt);

    leftLegPivot.rotation.x = dampVal(leftLegPivot.rotation.x, targetLLegX, jRate, dt);
    rightLegPivot.rotation.x = dampVal(rightLegPivot.rotation.x, targetRLegX, jRate, dt);
    leftKneePivot.rotation.x = dampVal(leftKneePivot.rotation.x, targetLKneeX, jRate, dt);
    rightKneePivot.rotation.x = dampVal(rightKneePivot.rotation.x, targetRKneeX, jRate, dt);

    leftArmPivot.rotation.x = dampVal(leftArmPivot.rotation.x, targetLArmX, jRate, dt);
    rightArmPivot.rotation.x = dampVal(rightArmPivot.rotation.x, targetRArmX, jRate, dt);
    leftArmPivot.rotation.y = dampVal(leftArmPivot.rotation.y, targetLArmY, jRate, dt);
    rightArmPivot.rotation.y = dampVal(rightArmPivot.rotation.y, targetRArmY, jRate, dt);
    leftArmPivot.rotation.z = dampVal(leftArmPivot.rotation.z, targetLArmZ, jRate, dt);
    rightArmPivot.rotation.z = dampVal(rightArmPivot.rotation.z, targetRArmZ, jRate, dt);

    leftForearmPivot.rotation.x = dampVal(leftForearmPivot.rotation.x, targetLForeX, jRate, dt);
    rightForearmPivot.rotation.x = dampVal(rightForearmPivot.rotation.x, targetRForeX, jRate, dt);

    if (sarungMesh.visible) {
      const targetSarungRx = moveBlend * swing * 0.08;
      const targetSarungRz = moveBlend * cosPhase * 0.025;
      sarungMesh.rotation.x = dampVal(sarungMesh.rotation.x, targetSarungRx, 14, dt);
      sarungMesh.rotation.z = dampVal(sarungMesh.rotation.z, targetSarungRz, 14, dt);
    }
  };

  return {
    root,
    torso,
    head,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    toolHolder,
    updateAnimation,
    setHeldTool,
    setWearingSarung,
    get isWearingSarung() {
      return isWearingSarung;
    },
  };
}
