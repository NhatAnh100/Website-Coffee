/**
 * MÔ HÌNH LY TRÀ SỮA TRÂN CHÂU TƯƠNG TÁC BẰNG HTML5 CANVAS (BOBACUPCANVAS.JSX)
 * - Mô phỏng vật lý chất lỏng trà sữa sóng sánh, bọt khí nổi lên và 28 viên trân châu chuyển động bên trong ly
 * - Di chuột qua lại làm nghiêng mặt trà; bấm vào ly để lắc mạnh làm trân châu bay lên và rơi xuống
 */
import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../i18n/translations.js';

export default function BobaCupCanvas({ isActive }) {
  const { t } = useLanguage();
  const stageRef = useRef(null);
  const cupRef = useRef(null);
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const shakeTimerRef = useRef(null);

  const [isShaking, setIsShaking] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const cupEl = cupRef.current;
    if (!canvas || !cupEl) return;

    const ctx = canvas.getContext('2d');
    const pearls = [];
    const bubbles = [];
    let size = 470;
    let rafId = null;
    let tiltAccelX = 0;
    let active = isActive;

    // Khởi tạo trạng thái vật lý của mặt nước trà sữa (độ nghiêng, vận tốc, năng lượng sóng)
    const fluid = {
      tilt: 0,
      vel: 0,
      energy: 0.14,
      phase: 0,
      swirl: 0
    };

    const TOP_Y = 0.492;
    const SURFACE_Y = 0.548;
    const BOT_Y = 0.882;
    const TOP_LEFT = 0.314;
    const TOP_RIGHT = 0.686;
    const BOT_LEFT = 0.365;
    const BOT_RIGHT = 0.635;

    // Tính giới hạn thành ly trái/phải theo độ cao y để trân châu không lọt ra ngoài thành ly
    const getWallBoundsAtY = (ny) => {
      const t = Math.max(0, Math.min(1, (ny - TOP_Y) / (BOT_Y - TOP_Y)));
      return {
        left: (TOP_LEFT + (BOT_LEFT - TOP_LEFT) * t) * size,
        right: (TOP_RIGHT + (BOT_RIGHT - TOP_RIGHT) * t) * size
      };
    };

    const getFloorYAtX = (x) => {
      const halfSpan = (BOT_RIGHT - BOT_LEFT) * size * 0.5;
      const norm = Math.max(-1, Math.min(1, (x - size * 0.5) / halfSpan));
      return (BOT_Y + (1 - norm * norm) * 0.014) * size;
    };

    const getWaveSurfaceY = (x, phaseOffset = 0, ampScale = 1) => {
      const halfW = (TOP_RIGHT - TOP_LEFT) * size * 0.5;
      const relX = (x - size * 0.5) / halfW;
      const slopeOffset = fluid.tilt * relX * (size * 0.072);
      const ripple =
        Math.sin(relX * Math.PI * 1.45 + fluid.phase + phaseOffset) *
        (size * 0.022 * fluid.energy * ampScale) +
        Math.cos(relX * Math.PI * 2.5 - fluid.phase * 1.35 + phaseOffset) *
        (size * 0.01 * fluid.energy * ampScale);
      return SURFACE_Y * size + slopeOffset + ripple;
    };

    // Tự co giãn độ phân giải Canvas sắc nét theo kích thước màn hình (máy tính / điện thoại)
    const resizeCanvas = () => {
      const rect = cupEl.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextSize = Math.max(240, rect.width || 470);
      const scale = size > 0 ? nextSize / size : 1;
      size = nextSize;
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (pearls.length > 0 && Math.abs(scale - 1) > 0.01) {
        pearls.forEach((p) => {
          p.x *= scale;
          p.y *= scale;
          p.r = p.rRatio * size;
        });
        bubbles.forEach((b) => {
          b.x *= scale;
          b.y *= scale;
        });
      }
    };

    // Tạo ngẫu nhiên 28 viên trân châu và 14 bọt khí ban đầu bên trong ly
    const initPearls = () => {
      pearls.length = 0;
      bubbles.length = 0;
      for (let i = 0; i < 28; i += 1) {
        const layer = i < 12 ? 0 : 1;
        const rRatio = 0.025 + Math.random() * 0.0055;
        const r = rRatio * size;
        const ny = 0.72 + Math.random() * 0.15;
        const bounds = getWallBoundsAtY(ny);
        const x =
          bounds.left + r + Math.random() * Math.max(10, bounds.right - bounds.left - r * 2);
        pearls.push({
          x,
          y: ny * size,
          vx: (Math.random() - 0.5) * 0.8,
          vy: (Math.random() - 0.5) * 0.8,
          rRatio,
          r,
          layer,
          shineAngle: -0.65 + (Math.random() - 0.5) * 0.4
        });
      }
      for (let i = 0; i < 14; i += 1) {
        const ny = 0.58 + Math.random() * 0.28;
        const bounds = getWallBoundsAtY(ny);
        bubbles.push({
          x: bounds.left + 8 + Math.random() * Math.max(10, bounds.right - bounds.left - 16),
          y: ny * size,
          r: 1.5 + Math.random() * 2.5,
          speed: 0.25 + Math.random() * 0.45,
          alpha: 0.22 + Math.random() * 0.35
        });
      }
    };

    const shakeTimers = [];
    const shakeInteriorPearls = () => {
      const applyBeat = (dirX, lift, waveKick) => {
        fluid.vel += dirX * waveKick;
        fluid.energy = Math.min(1.65, fluid.energy + 0.55);
        pearls.forEach((p) => {
          const rand = 0.65 + Math.random() * 0.75;
          p.vx += (dirX * 5.0 + (Math.random() - 0.5) * 4.5) * rand;
          p.vy -= (lift + Math.random() * 6.0) * rand;
        });
      };
      applyBeat(-1, 6.2, 0.22);
      shakeTimers.push(setTimeout(() => applyBeat(1, 7.0, 0.26), 140));
      shakeTimers.push(setTimeout(() => applyBeat(-1, 5.2, 0.2), 290));
      shakeTimers.push(setTimeout(() => applyBeat(1, 3.8, 0.16), 440));
    };

    const traceCupClipPath = () => {
      ctx.beginPath();
      ctx.moveTo(TOP_LEFT * size, TOP_Y * size);
      ctx.lineTo(TOP_RIGHT * size, TOP_Y * size);
      ctx.lineTo(BOT_RIGHT * size, BOT_Y * size);
      ctx.quadraticCurveTo(size * 0.5, (BOT_Y + 0.02) * size, BOT_LEFT * size, BOT_Y * size);
      ctx.closePath();
    };

    const drawSloshingLiquid = () => {
      const xStart = (TOP_LEFT - 0.02) * size;
      const xEnd = (TOP_RIGHT + 0.02) * size;
      const steps = 28;
      const dx = (xEnd - xStart) / steps;
      const bottomLimit = (BOT_Y + 0.03) * size;

      ctx.beginPath();
      for (let i = 0; i <= steps; i += 1) {
        const x = xStart + i * dx;
        const y = getWaveSurfaceY(x, 1.9, 0.9) - size * 0.008;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineTo(xEnd, bottomLimit);
      ctx.lineTo(xStart, bottomLimit);
      ctx.closePath();
      const backGrad = ctx.createLinearGradient(0, SURFACE_Y * size, 0, bottomLimit);
      backGrad.addColorStop(0, 'rgba(184, 114, 58, 0.42)');
      backGrad.addColorStop(0.55, 'rgba(156, 90, 40, 0.22)');
      backGrad.addColorStop(1, 'rgba(92, 40, 14, 0.28)');
      ctx.fillStyle = backGrad;
      ctx.fill();

      ctx.beginPath();
      const crestPoints = [];
      for (let i = 0; i <= steps; i += 1) {
        const x = xStart + i * dx;
        const y = getWaveSurfaceY(x, 0, 1);
        crestPoints.push({ x, y });
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineTo(xEnd, bottomLimit);
      ctx.lineTo(xStart, bottomLimit);
      ctx.closePath();
      const frontGrad = ctx.createLinearGradient(0, (SURFACE_Y - 0.04) * size, 0, bottomLimit);
      frontGrad.addColorStop(0, 'rgba(235, 186, 134, 0.56)');
      frontGrad.addColorStop(0.32, 'rgba(208, 142, 82, 0.36)');
      frontGrad.addColorStop(0.72, 'rgba(148, 76, 30, 0.24)');
      frontGrad.addColorStop(1, 'rgba(82, 32, 10, 0.44)');
      ctx.fillStyle = frontGrad;
      ctx.fill();

      const swirlShift = fluid.tilt * size * 0.14 + Math.sin(fluid.swirl) * size * 0.028;
      ctx.save();
      ctx.beginPath();
      const ry = size * 0.68;
      ctx.moveTo(xStart, ry + fluid.tilt * size * 0.05);
      ctx.bezierCurveTo(
        size * 0.42 + swirlShift,
        ry - size * (0.04 + 0.025 * fluid.energy),
        size * 0.58 + swirlShift,
        ry + size * (0.05 + 0.025 * fluid.energy),
        xEnd,
        ry - fluid.tilt * size * 0.05
      );
      ctx.lineWidth = size * 0.036;
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(168, 92, 36, 0.22)';
      ctx.stroke();

      ctx.beginPath();
      const ry2 = size * 0.74;
      ctx.moveTo(xStart, ry2 - fluid.tilt * size * 0.04);
      ctx.bezierCurveTo(
        size * 0.45 - swirlShift * 0.8,
        ry2 + size * (0.04 + 0.02 * fluid.energy),
        size * 0.56 - swirlShift * 0.8,
        ry2 - size * (0.04 + 0.02 * fluid.energy),
        xEnd,
        ry2 + fluid.tilt * size * 0.04
      );
      ctx.lineWidth = size * 0.026;
      ctx.strokeStyle = 'rgba(255, 244, 226, 0.28)';
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      crestPoints.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.strokeStyle = 'rgba(255, 250, 240, 0.82)';
      ctx.lineWidth = Math.max(2.5, size * 0.0085);
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();

      bubbles.forEach((b) => {
        const surfY = getWaveSurfaceY(b.x, 0, 1);
        if (b.y > surfY + 4) {
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 249, 238, ${b.alpha})`;
          ctx.fill();
        }
      });
    };

    const drawSubmergedPearl = (p) => {
      const isBack = p.layer === 0;
      ctx.beginPath();
      ctx.arc(p.x, p.y + 1.5, p.r * 1.06, 0, Math.PI * 2);
      ctx.fillStyle = isBack ? 'rgba(92, 46, 20, 0.14)' : 'rgba(65, 28, 10, 0.24)';
      ctx.fill();

      const grad = ctx.createRadialGradient(
        p.x - p.r * 0.34,
        p.y - p.r * 0.34,
        p.r * 0.08,
        p.x,
        p.y,
        p.r
      );
      if (isBack) {
        grad.addColorStop(0, '#9B6E52');
        grad.addColorStop(0.45, '#593320');
        grad.addColorStop(1, '#3A1D10');
      } else {
        grad.addColorStop(0, '#8A583C');
        grad.addColorStop(0.4, '#3B1C0E');
        grad.addColorStop(0.85, '#1F0C05');
        grad.addColorStop(1, '#140703');
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.globalAlpha = isBack ? 0.66 : 0.92;
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(
        p.x - p.r * 0.3,
        p.y - p.r * 0.32,
        p.r * 0.28,
        p.r * 0.17,
        p.shineAngle,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = isBack ? 'rgba(255, 242, 226, 0.35)' : 'rgba(255, 242, 228, 0.62)';
      ctx.fill();
      ctx.globalAlpha = 1;
    };

    const stepPhysics = (now) => {
      const targetTilt = tiltAccelX * 1.1 + Math.sin(now * 0.0014) * 0.055;
      fluid.vel += (targetTilt - fluid.tilt) * 0.048;
      fluid.vel *= 0.92;
      fluid.tilt = Math.max(-0.68, Math.min(0.68, fluid.tilt + fluid.vel));
      fluid.energy = Math.max(0.14, fluid.energy * 0.985 + Math.abs(fluid.vel) * 0.32);
      fluid.phase += 0.055 + fluid.energy * 0.065;
      fluid.swirl += 0.025 + Math.abs(fluid.vel) * 0.25;

      bubbles.forEach((b) => {
        b.y -= b.speed + fluid.energy * 0.35;
        b.x += fluid.vel * 16 + Math.sin(now * 0.004 + b.r) * 0.25;
        const bounds = getWallBoundsAtY(b.y / size);
        if (b.x < bounds.left + 4) b.x = bounds.left + 4;
        if (b.x > bounds.right - 4) b.x = bounds.right - 4;
        const surfY = getWaveSurfaceY(b.x, 0, 1);
        if (b.y < surfY + 4) {
          b.y = (BOT_Y - 0.02 - Math.random() * 0.06) * size;
          const botB = getWallBoundsAtY(b.y / size);
          b.x = botB.left + 8 + Math.random() * Math.max(10, botB.right - botB.left - 16);
        }
      });

      const gravity = 0.26 * (size / 470);
      const liquidDrag = 0.962;
      const sloshCurrent = fluid.vel * 4.8;

      for (let i = 0; i < pearls.length; i += 1) {
        const p = pearls[i];
        p.vx += tiltAccelX + sloshCurrent * (p.layer === 1 ? 1 : 0.72);
        p.vy += gravity;
        p.vx *= liquidDrag;
        p.vy *= liquidDrag;
        p.x += p.vx;
        p.y += p.vy;
      }

      for (let iter = 0; iter < 4; iter += 1) {
        for (let i = 0; i < pearls.length; i += 1) {
          const a = pearls[i];
          for (let j = i + 1; j < pearls.length; j += 1) {
            const b = pearls[j];
            const minDist = (a.r + b.r) * (a.layer === b.layer ? 0.96 : 0.72);
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 0.001 && distSq < minDist * minDist) {
              const dist = Math.sqrt(distSq);
              const overlap = (minDist - dist) * 0.5;
              const nx = dx / dist;
              const ny = dy / dist;
              a.x -= nx * overlap;
              a.y -= ny * overlap;
              b.x += nx * overlap;
              b.y += ny * overlap;
              const relVx = b.vx - a.vx;
              const relVy = b.vy - a.vy;
              const sepVel = relVx * nx + relVy * ny;
              if (sepVel < 0) {
                const impulse = sepVel * 0.52;
                a.vx += nx * impulse;
                a.vy += ny * impulse;
                b.vx -= nx * impulse;
                b.vy -= ny * impulse;
              }
            }
          }
        }

        for (let i = 0; i < pearls.length; i += 1) {
          const p = pearls[i];
          const waveCeiling = getWaveSurfaceY(p.x, 0, 1) + p.r * 0.5;
          if (p.y < waveCeiling) {
            p.y = waveCeiling;
            if (p.vy < 0) p.vy *= -0.3;
          }
          const floorY = getFloorYAtX(p.x);
          if (p.y + p.r > floorY) {
            p.y = floorY - p.r;
            if (p.vy > 0) p.vy *= -0.25;
            p.vx *= 0.92;
          }
          const bounds = getWallBoundsAtY(p.y / size);
          if (p.x - p.r < bounds.left) {
            p.x = bounds.left + p.r;
            if (p.vx < 0) p.vx *= -0.4;
          } else if (p.x + p.r > bounds.right) {
            p.x = bounds.right - p.r;
            if (p.vx > 0) p.vx *= -0.4;
          }
        }
      }
    };

    // Vòng lặp vẽ hoạt ảnh 60 khung hình/giây (chỉ chạy khi đang ở Trang chủ để tiết kiệm pin)
    const tick = (now) => {
      if (!active) {
        rafId = null;
        return;
      }
      stepPhysics(now);
      ctx.clearRect(0, 0, size, size);
      ctx.save();
      traceCupClipPath();
      ctx.clip();
      drawSloshingLiquid();
      for (let i = 0; i < pearls.length; i += 1) {
        if (pearls[i].layer === 0) drawSubmergedPearl(pearls[i]);
      }
      for (let i = 0; i < pearls.length; i += 1) {
        if (pearls[i].layer === 1) drawSubmergedPearl(pearls[i]);
      }
      const glassVeil = ctx.createLinearGradient(size * 0.31, 0, size * 0.69, 0);
      glassVeil.addColorStop(0, 'rgba(255, 248, 236, 0.3)');
      glassVeil.addColorStop(0.15, 'rgba(255, 252, 245, 0.16)');
      glassVeil.addColorStop(0.5, 'rgba(246, 222, 192, 0.06)');
      glassVeil.addColorStop(0.86, 'rgba(255, 244, 228, 0.12)');
      glassVeil.addColorStop(1, 'rgba(190, 148, 108, 0.22)');
      ctx.fillStyle = glassVeil;
      ctx.fillRect(size * 0.3, size * 0.48, size * 0.42, size * 0.44);
      ctx.restore();
      rafId = requestAnimationFrame(tick);
    };

    resizeCanvas();
    initPearls();
    if (active) {
      rafId = requestAnimationFrame(tick);
    }

    engineRef.current = {
      shakeInteriorPearls,
      setTilt: (val) => {
        tiltAccelX = val;
      }
    };

    window.addEventListener('resize', resizeCanvas);
    return () => {
      active = false;
      if (rafId) cancelAnimationFrame(rafId);
      shakeTimers.forEach(clearTimeout);
      window.removeEventListener('resize', resizeCanvas);
      clearTimeout(shakeTimerRef.current);
    };
  }, [isActive]);

  // Kích hoạt hiệu ứng lắc ly + xóc trân châu bên trong khi người dùng bấm vào ly
  const triggerShake = () => {
    setIsShaking(false);
    requestAnimationFrame(() => setIsShaking(true));
    engineRef.current?.shakeInteriorPearls();
    clearTimeout(shakeTimerRef.current);
    shakeTimerRef.current = setTimeout(() => {
      setIsShaking(false);
    }, 900);
  };

  // Theo dõi vị trí con trỏ chuột để làm sóng trà sữa nghiêng nhẹ theo tay
  const handleMouseMove = (e) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    engineRef.current?.setTilt(relX * 0.35);
  };

  return (
    <div
      ref={stageRef}
      id="heroBobaStage"
      className="hero-boba-stage"
      aria-label="Mô hình ly trà sữa trân châu chuyển động bên trong ly"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => engineRef.current?.setTilt(0)}
    >
      <div
        ref={cupRef}
        id="bobaCupInteractive"
        className={`boba-cup-wrap ${isShaking ? 'is-shaking' : ''}`}
        role="button"
        tabIndex={0}
        title="Bấm vào ly để lắc trân châu!"
        aria-label="Lắc ly trà sữa trân châu"
        onClick={triggerShake}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            triggerShake();
          }
        }}
      >
        <img
          className="boba-cup-photo"
          src="assets/hero-boba-cup-clean.png"
          alt="Ly trà sữa trân châu đường đen 3D Hà Phương Tea"
        />
        <canvas ref={canvasRef} id="bobaPhysicsCanvas" className="boba-physics-canvas" aria-hidden="true" />
      </div>

      <div className="boba-float-card card-bottom">
        <span className="bfc-dot" aria-hidden="true" />
        <span id="bobaShakeHint">{isShaking ? t('bobaHintShake') : t('bobaHintIdle')}</span>
      </div>
    </div>
  );
}
