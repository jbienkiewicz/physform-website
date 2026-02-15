import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import ModelerSection from './components/ModelerSection';

// Lazy load heavy 3D components
const UnifiedDemo = lazy(() => import('./components/UnifiedDemo'));
const Physics3D = lazy(() => import('./components/Physics3D'));

// ============================================================================
// ICONS (minimal SVG)
// ============================================================================
const Icons = {
  arrow: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  check: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M3 8l4 4 6-8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  menu: (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
  close: (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
  cpu: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>
    </svg>
  ),
  wifi: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M5 12.55a11 11 0 0114 0M8.53 16.11a6 6 0 016.95 0"/><circle cx="12" cy="20" r="1" fill="currentColor"/>
    </svg>
  ),
  thermometer: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M14 14.76V3.5a2.5 2.5 0 00-5 0v11.26a4.5 4.5 0 105 0z"/>
    </svg>
  ),
  glasses: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="6" cy="15" r="4"/><circle cx="18" cy="15" r="4"/><path d="M10 15h4M2 15V9a2 2 0 012-2h2M22 15V9a2 2 0 00-2-2h-2"/>
    </svg>
  ),
};

// Platform logos as simple text badges
const platforms = [
  { name: 'Isaac Sim', short: 'NVIDIA' },
  { name: 'Unity', short: 'Unity' },
  { name: 'Unreal', short: 'Unreal' },
  { name: 'ROS 2', short: 'ROS2' },
  { name: 'MATLAB', short: 'MATLAB' },
  { name: 'Python', short: 'Python' },
];

// ============================================================================
// BUILDING VISUALIZATION
// ============================================================================
function BuildingDiagram({ showPhysics = false }) {
  const canvasRef = useRef(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    
    const width = rect.width;
    const height = rect.height;
    
    // Background
    ctx.fillStyle = '#FAFAFA';
    ctx.fillRect(0, 0, width, height);
    
    const padding = 32;
    const buildingX = padding;
    const buildingY = padding;
    const buildingW = width - padding * 2;
    const buildingH = height - padding * 2;
    
    const rooms = [
      { x: 0, y: 0, w: 0.4, h: 0.5, name: 'Office A' },
      { x: 0.4, y: 0, w: 0.35, h: 0.5, name: 'Office B' },
      { x: 0.75, y: 0, w: 0.25, h: 0.6, name: 'Server' },
      { x: 0, y: 0.5, w: 0.45, h: 0.5, name: 'Conference' },
      { x: 0.45, y: 0.5, w: 0.3, h: 0.5, name: 'Lobby' },
      { x: 0.75, y: 0.6, w: 0.25, h: 0.4, name: 'Break' },
    ];
    
    if (showPhysics) {
      const signalStrength = [0.95, 0.6, 0.12, 0.5, 0.4, 0.18];
      
      rooms.forEach((room, i) => {
        const rx = buildingX + buildingW * room.x;
        const ry = buildingY + buildingH * room.y;
        const rw = buildingW * room.w;
        const rh = buildingH * room.h;
        
        const signal = signalStrength[i];
        // Green to red gradient
        const r = Math.floor(239 * (1 - signal) + 34 * signal);
        const g = Math.floor(68 * (1 - signal) + 197 * signal);
        const b = Math.floor(68 * (1 - signal) + 94 * signal);
        
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.15)`;
        ctx.fillRect(rx + 1, ry + 1, rw - 2, rh - 2);
      });
    }
    
    // Room outlines
    ctx.strokeStyle = '#E5E5E5';
    ctx.lineWidth = 1;
    
    rooms.forEach(room => {
      const rx = buildingX + buildingW * room.x;
      const ry = buildingY + buildingH * room.y;
      const rw = buildingW * room.w;
      const rh = buildingH * room.h;
      
      ctx.strokeRect(rx, ry, rw, rh);
      
      ctx.fillStyle = '#999';
      ctx.font = '500 11px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(room.name, rx + rw / 2, ry + rh / 2 + 4);
    });
    
    // Walls with physics labels
    const walls = [
      { x1: 0.4, y1: 0, x2: 0.4, y2: 0.5, db: '12 dB', thick: 3 },
      { x1: 0.75, y1: 0, x2: 0.75, y2: 1, db: '45 dB', thick: 4 },
      { x1: 0, y1: 0.5, x2: 0.75, y2: 0.5, db: '3 dB', thick: 2 },
    ];
    
    walls.forEach(wall => {
      const x1 = buildingX + buildingW * wall.x1;
      const y1 = buildingY + buildingH * wall.y1;
      const x2 = buildingX + buildingW * wall.x2;
      const y2 = buildingY + buildingH * wall.y2;
      
      ctx.strokeStyle = showPhysics ? '#666' : '#CCC';
      ctx.lineWidth = wall.thick;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      
      if (showPhysics) {
        const midX = (x1 + x2) / 2;
        const midY = (y1 + y2) / 2;
        const isVertical = Math.abs(x1 - x2) < 1;
        
        ctx.save();
        if (isVertical) {
          ctx.translate(midX + 16, midY);
          ctx.rotate(-Math.PI / 2);
        } else {
          ctx.translate(midX, midY - 12);
        }
        
        ctx.fillStyle = '#FFF';
        ctx.fillRect(-20, -9, 40, 18);
        ctx.strokeStyle = '#E5E5E5';
        ctx.lineWidth = 1;
        ctx.strokeRect(-20, -9, 40, 18);
        ctx.fillStyle = '#EF4444';
        ctx.font = '600 10px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(wall.db, 0, 4);
        ctx.restore();
      }
    });
    
    // Building border
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    ctx.strokeRect(buildingX, buildingY, buildingW, buildingH);
    
    // Signal source indicator
    if (showPhysics) {
      const signalX = buildingX + buildingW * 0.15;
      const signalY = buildingY + buildingH * 0.25;
      
      ctx.beginPath();
      ctx.arc(signalX, signalY, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#3B82F6';
      ctx.fill();
      
      // Legend
      ctx.fillStyle = '#666';
      ctx.font = '500 10px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Signal strength:', padding, height - 12);
      
      const gradW = 60;
      const grad = ctx.createLinearGradient(padding + 80, 0, padding + 80 + gradW, 0);
      grad.addColorStop(0, '#22C55E');
      grad.addColorStop(1, '#EF4444');
      ctx.fillStyle = grad;
      ctx.fillRect(padding + 80, height - 20, gradW, 10);
    }
    
  }, [showPhysics]);
  
  return (
    <canvas 
      ref={canvasRef} 
      style={{ width: '100%', height: '280px', borderRadius: '8px', border: '1px solid #E5E5E5' }}
    />
  );
}

// ============================================================================
// EMAIL CAPTURE
// ============================================================================
function EmailCapture({ dark = false }) {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <div className={`email-success ${dark ? 'dark' : ''}`}>
        {Icons.check}
        <span>We'll be in touch.</span>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (email) setSubmitted(true); }} className={`email-form ${dark ? 'dark' : ''}`}>
      <input
        type="email"
        placeholder="you@company.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <button type="submit">
        Get Early Access {Icons.arrow}
      </button>
    </form>
  );
}

// ============================================================================
// MAIN APP
// ============================================================================
export default function PhysFormSite() {
  const [showPhysics, setShowPhysics] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  
  return (
    <div className="site">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }
        
        html {
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
        
        .site {
          background: #FFF;
          min-height: 100vh;
          color: #111;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          line-height: 1.5;
          font-size: 15px;
        }
        
        /* ============ NAV ============ */
        .nav {
          position: sticky;
          top: 0;
          z-index: 50;
          background: rgba(255,255,255,0.8);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid #F0F0F0;
        }
        
        .nav-inner {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0 24px;
          height: 64px;
          max-width: 1200px;
          margin: 0 auto;
        }
        
        .nav-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          font-weight: 600;
          font-size: 16px;
          letter-spacing: -0.3px;
          text-decoration: none;
          color: #111;
        }
        
        .nav-logo-mark {
          width: 28px;
          height: 28px;
          background: #111;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #FFF;
          font-weight: 700;
          font-size: 14px;
        }
        
        .nav-links {
          display: flex;
          align-items: center;
          gap: 32px;
        }
        
        .nav-links a {
          color: #666;
          text-decoration: none;
          font-size: 14px;
          font-weight: 500;
          transition: color 0.15s;
        }
        
        .nav-links a:hover {
          color: #111;
        }
        
        .nav-cta {
          padding: 8px 16px;
          background: #111;
          color: #FFF !important;
          border-radius: 6px;
          font-size: 13px !important;
        }
        
        .nav-cta:hover {
          background: #333;
        }
        
        .nav-mobile-toggle {
          display: none;
          background: none;
          border: none;
          cursor: pointer;
          padding: 8px;
          color: #111;
        }
        
        /* Mobile nav overlay */
        .mobile-nav {
          position: fixed;
          top: 0;
          right: 0;
          bottom: 0;
          width: 280px;
          background: #FFF;
          z-index: 100;
          padding: 24px;
          box-shadow: -4px 0 24px rgba(0,0,0,0.1);
          transform: translateX(100%);
          transition: transform 0.25s ease;
        }
        
        .mobile-nav.open {
          transform: translateX(0);
        }
        
        .mobile-nav-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.4);
          z-index: 99;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.25s;
        }
        
        .mobile-nav-overlay.open {
          opacity: 1;
          pointer-events: auto;
        }
        
        .mobile-nav-close {
          position: absolute;
          top: 20px;
          right: 20px;
          background: none;
          border: none;
          cursor: pointer;
          color: #666;
        }
        
        .mobile-nav-links {
          display: flex;
          flex-direction: column;
          gap: 24px;
          margin-top: 64px;
        }
        
        .mobile-nav-links a {
          color: #111;
          text-decoration: none;
          font-size: 18px;
          font-weight: 500;
        }
        
        /* ============ SECTIONS ============ */
        .section {
          padding: 120px 24px;
          max-width: 1200px;
          margin: 0 auto;
        }
        
        .section-sm {
          padding: 80px 24px;
        }
        
        .section-full {
          max-width: none;
          padding-left: 0;
          padding-right: 0;
        }
        
        .section-gray {
          background: #FAFAFA;
        }
        
        .section-dark {
          background: #0A0A0A;
          color: #FFF;
        }
        
        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 24px;
        }
        
        /* ============ HERO ============ */
        .hero {
          padding: 100px 24px 120px;
          max-width: 1200px;
          margin: 0 auto;
        }
        
        .hero-content {
          max-width: 720px;
        }
        
        .hero-eyebrow {
          display: inline-block;
          color: #666;
          font-size: 13px;
          font-weight: 500;
          letter-spacing: 0.5px;
          text-transform: uppercase;
          margin-bottom: 16px;
        }
        
        .hero-title {
          font-size: 64px;
          font-weight: 700;
          line-height: 1.05;
          letter-spacing: -2.5px;
          margin-bottom: 24px;
          color: #111;
        }
        
        .hero-desc {
          font-size: 20px;
          color: #666;
          line-height: 1.6;
          max-width: 540px;
          margin-bottom: 40px;
        }
        
        .hero-platforms {
          margin-top: 56px;
          padding-top: 32px;
          border-top: 1px solid #E5E5E5;
        }
        
        .hero-platforms-label {
          font-size: 12px;
          color: #999;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          font-weight: 500;
          margin-bottom: 16px;
        }
        
        .platform-badges {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        
        .platform-badge {
          padding: 8px 14px;
          background: #FFF;
          border: 1px solid #E5E5E5;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 500;
          color: #444;
          transition: all 0.15s;
        }
        
        .platform-badge:hover {
          border-color: #CCC;
          background: #FAFAFA;
        }
        
        /* ============ EMAIL FORM ============ */
        .email-form {
          display: flex;
          gap: 8px;
        }
        
        .email-form input {
          padding: 12px 16px;
          background: #FFF;
          border: 1px solid #E5E5E5;
          border-radius: 8px;
          font-size: 14px;
          width: 260px;
          outline: none;
          font-family: inherit;
          transition: border-color 0.15s;
        }
        
        .email-form input:focus {
          border-color: #111;
        }
        
        .email-form button {
          padding: 12px 20px;
          background: #111;
          color: #FFF;
          border: none;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          font-family: inherit;
          transition: background 0.15s;
        }
        
        .email-form button:hover {
          background: #333;
        }
        
        .email-form.dark input {
          background: rgba(255,255,255,0.1);
          border-color: rgba(255,255,255,0.2);
          color: #FFF;
        }
        
        .email-form.dark input::placeholder {
          color: rgba(255,255,255,0.5);
        }
        
        .email-form.dark input:focus {
          border-color: rgba(255,255,255,0.4);
        }
        
        .email-form.dark button {
          background: #FFF;
          color: #111;
        }
        
        .email-success {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 12px 20px;
          background: #F0FDF4;
          border-radius: 8px;
          color: #166534;
          font-weight: 500;
          font-size: 14px;
        }
        
        .email-success.dark {
          background: rgba(34, 197, 94, 0.15);
          color: #4ADE80;
        }
        
        /* ============ PROBLEM ============ */
        .problem-header {
          max-width: 600px;
          margin-bottom: 64px;
        }
        
        .problem-header h2 {
          font-size: 40px;
          font-weight: 700;
          letter-spacing: -1.5px;
          line-height: 1.1;
          margin-bottom: 20px;
        }
        
        .problem-header p {
          font-size: 18px;
          color: #666;
          line-height: 1.7;
        }
        
        .problem-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 80px;
          align-items: start;
        }
        
        .diagram-wrapper {
          position: sticky;
          top: 100px;
        }
        
        .toggle-row {
          display: flex;
          gap: 8px;
          margin-top: 16px;
        }
        
        .toggle-btn {
          padding: 8px 16px;
          border: 1px solid #E5E5E5;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          background: #FFF;
          color: #666;
          font-family: inherit;
          transition: all 0.15s;
        }
        
        .toggle-btn:hover {
          border-color: #CCC;
        }
        
        .toggle-btn.active {
          background: #111;
          color: #FFF;
          border-color: #111;
        }
        
        .explanation h3 {
          font-size: 24px;
          font-weight: 600;
          letter-spacing: -0.5px;
          margin-bottom: 16px;
        }
        
        .explanation p {
          color: #666;
          line-height: 1.7;
          margin-bottom: 24px;
        }
        
        .code-block {
          background: #FAFAFA;
          border: 1px solid #E5E5E5;
          border-radius: 8px;
          padding: 20px;
          font-family: 'SF Mono', 'Fira Code', monospace;
          font-size: 13px;
          line-height: 1.8;
          color: #333;
        }
        
        .code-block .key {
          color: #999;
        }
        
        /* ============ APPLICATIONS ============ */
        .section-header {
          max-width: 560px;
          margin-bottom: 64px;
        }
        
        .section-header h2 {
          font-size: 40px;
          font-weight: 700;
          letter-spacing: -1.5px;
          line-height: 1.1;
          margin-bottom: 20px;
        }
        
        .section-header p {
          font-size: 18px;
          color: #666;
          line-height: 1.7;
        }
        
        .apps-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 24px;
        }
        
        .app-card {
          padding: 32px 28px;
          background: #FAFAFA;
          border-radius: 12px;
          transition: all 0.2s;
        }
        
        .app-card:hover {
          background: #F0F0F0;
        }
        
        .app-card-icon {
          color: #666;
          margin-bottom: 20px;
        }
        
        .app-card h3 {
          font-size: 17px;
          font-weight: 600;
          margin-bottom: 8px;
          letter-spacing: -0.3px;
        }
        
        .app-card p {
          font-size: 14px;
          color: #666;
          line-height: 1.6;
        }
        
        /* ============ PROOF (DARK) ============ */
        .proof-header {
          text-align: center;
          max-width: 600px;
          margin: 0 auto 80px;
        }
        
        .proof-header h2 {
          font-size: 40px;
          font-weight: 700;
          letter-spacing: -1.5px;
          margin-bottom: 16px;
        }
        
        .proof-header p {
          font-size: 18px;
          color: #999;
          line-height: 1.7;
        }
        
        .proof-stats {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 48px;
          margin-bottom: 80px;
        }
        
        .proof-stat {
          text-align: center;
        }
        
        .proof-stat-value {
          font-size: 80px;
          font-weight: 700;
          letter-spacing: -4px;
          line-height: 1;
        }
        
        .proof-stat-value.highlight {
          color: #3B82F6;
        }
        
        .proof-stat-value.muted {
          color: #666;
        }
        
        .proof-stat-label {
          font-size: 14px;
          color: #666;
          margin-top: 12px;
        }
        
        .proof-vs {
          font-size: 20px;
          color: #444;
          font-weight: 500;
        }
        
        .domains-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          max-width: 900px;
          margin: 0 auto;
        }
        
        .domain-card {
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px;
          padding: 28px 20px;
          text-align: center;
        }
        
        .domain-label {
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 8px;
        }
        
        .domain-value {
          font-size: 36px;
          font-weight: 700;
          letter-spacing: -1px;
        }
        
        .domain-metric {
          font-size: 13px;
          color: #666;
          margin-top: 4px;
        }
        
        .proof-footer {
          text-align: center;
          color: #666;
          font-size: 13px;
          margin-top: 48px;
        }
        
        /* ============ HOW IT WORKS ============ */
        .steps-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 48px;
        }
        
        .step-num {
          font-size: 12px;
          font-weight: 600;
          color: #999;
          margin-bottom: 16px;
        }
        
        .step h3 {
          font-size: 20px;
          font-weight: 600;
          letter-spacing: -0.3px;
          margin-bottom: 12px;
        }
        
        .step p {
          font-size: 14px;
          color: #666;
          line-height: 1.7;
        }
        
        /* ============ ARCHITECTURE ============ */
        .architecture {
          max-width: 800px;
          margin: 0 auto;
        }
        
        .architecture h2 {
          font-size: 32px;
          font-weight: 700;
          letter-spacing: -1px;
          text-align: center;
          margin-bottom: 48px;
        }
        
        .arch-stack {
          border: 1px solid #E5E5E5;
          border-radius: 12px;
          overflow: hidden;
        }
        
        .arch-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 28px;
          border-bottom: 1px solid #E5E5E5;
          background: #FFF;
        }
        
        .arch-row:last-child {
          border-bottom: none;
        }
        
        .arch-row.highlight {
          background: #F0F7FF;
        }
        
        .arch-row-label {
          font-family: 'SF Mono', 'Fira Code', monospace;
          font-size: 13px;
          font-weight: 500;
          color: #666;
        }
        
        .arch-row.highlight .arch-row-label {
          color: #3B82F6;
          font-weight: 600;
        }
        
        .arch-row-detail {
          font-size: 13px;
          color: #999;
        }
        
        .arch-footer {
          text-align: center;
          color: #666;
          margin-top: 32px;
          font-size: 15px;
        }
        
        /* ============ TEAM ============ */
        .team {
          max-width: 600px;
          margin: 0 auto;
          text-align: center;
        }
        
        .team h2 {
          font-size: 32px;
          font-weight: 700;
          letter-spacing: -1px;
          margin-bottom: 12px;
        }
        
        .team > p {
          color: #666;
          margin-bottom: 48px;
        }
        
        .team-grid {
          display: flex;
          justify-content: center;
          gap: 64px;
        }
        
        .team-member {
          text-align: center;
        }
        
        .team-avatar {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: #F5F5F5;
          margin: 0 auto 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 32px;
        }
        
        .team-name {
          font-weight: 600;
          font-size: 16px;
        }
        
        .team-role {
          color: #666;
          font-size: 14px;
        }
        
        /* ============ CTA ============ */
        .cta {
          text-align: center;
          max-width: 560px;
          margin: 0 auto;
        }
        
        .cta h2 {
          font-size: 40px;
          font-weight: 700;
          letter-spacing: -1.5px;
          margin-bottom: 16px;
        }
        
        .cta > p {
          color: #999;
          font-size: 18px;
          margin-bottom: 40px;
          line-height: 1.6;
        }
        
        .cta .email-form {
          justify-content: center;
        }
        
        /* ============ FOOTER ============ */
        .footer {
          padding: 32px 24px;
          border-top: 1px solid #E5E5E5;
        }
        
        .footer-inner {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 13px;
          color: #666;
        }
        
        .footer-brand {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 500;
        }
        
        .footer-logo {
          font-size: 16px;
        }
        
        .footer-copy {
          color: #999;
          font-weight: 400;
          margin-left: 16px;
        }
        
        .footer-links {
          display: flex;
          gap: 24px;
        }
        
        .footer-links a {
          color: #666;
          text-decoration: none;
        }
        
        .footer-links a:hover {
          color: #111;
        }
        
        /* ============ RESPONSIVE ============ */
        @media (max-width: 1024px) {
          .apps-grid, .domains-grid, .steps-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          
          .problem-grid {
            grid-template-columns: 1fr;
            gap: 48px;
          }
          
          .diagram-wrapper {
            position: static;
          }
        }
        
        @media (max-width: 768px) {
          .nav-links {
            display: none;
          }
          
          .nav-mobile-toggle {
            display: block;
          }
          
          .hero-title {
            font-size: 44px;
            letter-spacing: -1.5px;
          }
          
          .hero-desc {
            font-size: 17px;
          }
          
          .section-header h2,
          .problem-header h2,
          .proof-header h2 {
            font-size: 32px;
          }
          
          .proof-stat-value {
            font-size: 56px;
          }
          
          .proof-stats {
            gap: 24px;
          }
        }
        
        @media (max-width: 600px) {
          .section {
            padding: 80px 20px;
          }
          
          .hero {
            padding: 60px 20px 80px;
          }
          
          .hero-title {
            font-size: 36px;
            letter-spacing: -1px;
          }
          
          .apps-grid, .domains-grid, .steps-grid {
            grid-template-columns: 1fr;
            gap: 16px;
          }
          
          .email-form {
            flex-direction: column;
          }
          
          .email-form input {
            width: 100%;
          }
          
          .email-form button {
            width: 100%;
            justify-content: center;
          }
          
          .proof-stats {
            flex-direction: column;
            gap: 32px;
          }
          
          .proof-vs {
            display: none;
          }
          
          .team-grid {
            flex-direction: column;
            gap: 32px;
          }
          
          .footer-inner {
            flex-direction: column;
            gap: 16px;
            text-align: center;
          }
          
          .cta h2, .architecture h2, .team h2 {
            font-size: 28px;
          }
          
          .platform-badges {
            justify-content: center;
          }
        }
      `}</style>
      
      {/* NAV */}
      <nav className="nav">
        <div className="nav-inner">
          <a href="/" className="nav-logo">
            <div className="nav-logo-mark">⬚</div>
            <span>PhysForm</span>
          </a>
          
          <div className="nav-links">
            <a href="#demo">Demo</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#what-you-get">What You Get</a>
            <a href="#applications">Applications</a>
            <a href="/PhysForm_Technical_White_Paper.html">Research</a>
            <a href="mailto:jake@physform.com" className="nav-cta">Contact</a>
          </div>
          
          <button className="nav-mobile-toggle" onClick={() => setMobileNavOpen(true)}>
            {Icons.menu}
          </button>
        </div>
      </nav>
      
      {/* Mobile nav */}
      <div className={`mobile-nav-overlay ${mobileNavOpen ? 'open' : ''}`} onClick={() => setMobileNavOpen(false)} />
      <div className={`mobile-nav ${mobileNavOpen ? 'open' : ''}`}>
        <button className="mobile-nav-close" onClick={() => setMobileNavOpen(false)}>
          {Icons.close}
        </button>
        <div className="mobile-nav-links">
          <a href="#demo" onClick={() => setMobileNavOpen(false)}>Demo</a>
          <a href="#how-it-works" onClick={() => setMobileNavOpen(false)}>How It Works</a>
          <a href="#what-you-get" onClick={() => setMobileNavOpen(false)}>What You Get</a>
          <a href="#applications" onClick={() => setMobileNavOpen(false)}>Applications</a>
          <a href="/PhysForm_Technical_White_Paper.html" onClick={() => setMobileNavOpen(false)}>Research</a>
          <a href="mailto:jake@physform.com" onClick={() => setMobileNavOpen(false)}>Contact</a>
        </div>
      </div>

      {/* HERO */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-eyebrow">Physics infrastructure for spatial AI</span>
          <h1 className="hero-title">Train robots that understand buildings.</h1>
          <p className="hero-desc">
            We encode RF propagation, thermal transfer, acoustic behavior, and surface friction into synthetic training environments—11 physics channels derived from engineering standards. Better simulation priors for faster sim-to-real transfer.
          </p>
          <EmailCapture />
          
          <div className="hero-platforms">
            <p className="hero-platforms-label">Works with your stack</p>
            <div className="platform-badges">
              {platforms.map(p => (
                <span key={p.name} className="platform-badge">{p.name}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* THE PROBLEM */}
      <section className="section section-gray">
        <div className="problem-header">
          <h2>Spatial AI works outdoors. Indoors, it fails.</h2>
          <p>
            Self-driving cars have GPS and clear sightlines. Indoor systems don't. They face walls that block signals, floors with varying traction, materials that conduct heat differently, and zones with acoustic constraints. Most simulations ignore this entirely.
          </p>
        </div>
        
        <div className="problem-grid">
          <div className="diagram-wrapper">
            <BuildingDiagram showPhysics={showPhysics} />
            <div className="toggle-row">
              <button 
                className={`toggle-btn ${!showPhysics ? 'active' : ''}`}
                onClick={() => setShowPhysics(false)}
              >
                Geometry Only
              </button>
              <button 
                className={`toggle-btn ${showPhysics ? 'active' : ''}`}
                onClick={() => setShowPhysics(true)}
              >
                With Physics
              </button>
            </div>
          </div>
          
          <div className="explanation">
            <h3>{showPhysics ? "Now your AI sees what's really there." : "This is what most simulations see."}</h3>
            <p>
              {showPhysics 
                ? "RF signal strength mapped per room. Wall attenuation labeled in decibels. Dead zones visible before you deploy."
                : "Walls, doors, rooms. Geometry tells you where obstacles are—but nothing about what those materials do to signals, heat, or sound."
              }
            </p>
            
            {showPhysics && (
              <div className="code-block">
                <div><span className="key">concrete_wall:</span> rf_loss=11.9dB, R=2.5</div>
                <div><span className="key">steel_frame:</span> rf_loss=45.0dB, R=0.3</div>
                <div><span className="key">vinyl_floor:</span> friction=0.45, acoustic=0.02</div>
                <div><span className="key">carpet_tile:</span> friction=0.65, acoustic=0.35</div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* APPLICATIONS */}
      <section id="applications" className="section">
        <div className="section-header">
          <h2>One physics layer. Many applications.</h2>
          <p>
            Any system that operates indoors benefits from understanding building physics. We provide the data layer that makes this possible.
          </p>
        </div>
        
        <div className="apps-grid">
          {[
            { icon: 'cpu', title: 'Robotics', desc: 'Simulation-trained robots with physics-aware navigation priors.' },
            { icon: 'glasses', title: 'AR / VR', desc: 'Pre-train spatial computing models to handle RF-blocking materials.' },
            { icon: 'thermometer', title: 'Smart Buildings', desc: 'Train HVAC optimization models on physics-accurate building data.' },
            { icon: 'wifi', title: 'Network Planning', desc: 'Coverage prediction trained on standards-based material attenuation.' },
          ].map((app) => (
            <div key={app.title} className="app-card">
              <div className="app-card-icon">{Icons[app.icon]}</div>
              <h3>{app.title}</h3>
              <p>{app.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PROOF */}
      <section className="section section-full section-dark">
        <div className="container">
          <div className="proof-header">
            <h2>Simulation-validated results.</h2>
            <p>
              Our encoder predicts physics accurately in simulation. Physics-aware training improves robot navigation. All results from NVIDIA Isaac Sim testing.
            </p>
          </div>
          
          {/* Encoder Accuracy Hero */}
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '12px', padding: '16px 32px', background: 'rgba(34, 197, 94, 0.1)', borderRadius: '12px', border: '1px solid rgba(34, 197, 94, 0.2)' }}>
              <span style={{ fontSize: '32px', fontWeight: '700', color: '#22C55E' }}>r = 0.74</span>
              <span style={{ color: '#999', fontSize: '14px' }}>encoder ↔ ground truth physics</span>
            </div>
          </div>
          
          <div className="proof-stats">
            <div className="proof-stat">
              <div className="proof-stat-value highlight">73%</div>
              <div className="proof-stat-label">Physics-trained</div>
            </div>
            <div className="proof-vs">vs</div>
            <div className="proof-stat">
              <div className="proof-stat-value muted">52%</div>
              <div className="proof-stat-label">Geometry only</div>
            </div>
          </div>
          
          <div className="domains-grid">
            {[
              { value: '45%', metric: 'fewer signal drops', domain: 'RF', color: '#3B82F6' },
              { value: '24%', metric: 'faster navigation', domain: 'Friction', color: '#22C55E' },
              { value: '79%', metric: 'fewer violations', domain: 'Acoustic', color: '#A855F7' },
              { value: '100%', metric: 'vs 0% baseline', domain: 'Thermal', color: '#F97316' },
            ].map(stat => (
              <div key={stat.domain} className="domain-card">
                <div className="domain-label" style={{ color: stat.color }}>{stat.domain}</div>
                <div className="domain-value">{stat.value}</div>
                <div className="domain-metric">{stat.metric}</div>
              </div>
            ))}
          </div>
          
          {/* Building Type Accuracy */}
          <div style={{ marginTop: '48px', textAlign: 'center' }}>
            <p style={{ color: '#999', fontSize: '13px', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Encoder accuracy by building type</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
              {[
                { type: 'Office', corr: '88%' },
                { type: 'School', corr: '85%' },
                { type: 'Restaurant', corr: '76%' },
                { type: 'Residential', corr: '70%' },
                { type: 'Retail', corr: '52%' },
              ].map(b => (
                <div key={b.type} style={{ padding: '12px 20px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <div style={{ fontSize: '20px', fontWeight: '600', color: '#FFF' }}>{b.corr}</div>
                  <div style={{ fontSize: '12px', color: '#666' }}>{b.type}</div>
                </div>
              ))}
            </div>
          </div>
          
          <p className="proof-footer">
            All results statistically significant (p &lt; 0.001). Tested across 10 diverse buildings in NVIDIA Isaac Sim.
          </p>
        </div>
      </section>

      {/* 3D BUILDING MODELER */}
      <ModelerSection />

      {/* UNIFIED 3D DEMO - Hero Demo */}
      <section id="demo" className="section section-dark">
        <div className="container">
          <div className="section-header" style={{ textAlign: 'center', maxWidth: '700px', margin: '0 auto 48px' }}>
            <h2 style={{ color: '#FFF' }}>See the difference in action.</h2>
            <p style={{ color: '#999' }}>
              Watch two robots race through a building. One understands physics—RF dead zones, material attenuation, signal propagation. The other only sees geometry. Watch what happens when the geometry-only robot tries to cut through the concrete core.
            </p>
          </div>
          <Suspense fallback={
            <div style={{ height: '600px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.05)', borderRadius: '12px' }}>
              <div style={{ color: '#666', fontSize: '14px' }}>Loading 3D demo...</div>
            </div>
          }>
            <UnifiedDemo className="h-[600px]" />
          </Suspense>
        </div>
      </section>

      {/* 3D PHYSICS VISUALIZATION - Volumetric View */}
      <section className="section section-gray">
        <div className="container">
          <div className="section-header" style={{ textAlign: 'center', maxWidth: '700px', margin: '0 auto 48px' }}>
            <h2>Volumetric physics visualization.</h2>
            <p>
              Explore RF propagation, thermal gradients, and acoustic fields in 3D. Toggle between physics channels. This is what your AI sees.
            </p>
          </div>
          <Suspense fallback={
            <div style={{ height: '500px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.05)', borderRadius: '12px' }}>
              <div style={{ color: '#666', fontSize: '14px' }}>Loading 3D visualization...</div>
            </div>
          }>
            <Physics3D className="h-[500px]" />
          </Suspense>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="section">
        <div className="section-header">
          <h2>How it works</h2>
          <p>
            We label building geometry with physics properties from engineering standards. No expensive simulation—just validated data.
          </p>
        </div>
        
        <div className="steps-grid">
          {[
            { num: '01', title: 'Generate', desc: '20+ building archetypes. Office, hospital, warehouse, lab. Procedurally generated with realistic floor plans.' },
            { num: '02', title: 'Label', desc: '45+ materials with properties from ASHRAE, ITU-R, and ASTM standards. RF attenuation, thermal conductivity, acoustic absorption, surface friction, and more.' },
            { num: '03', title: 'Encode', desc: '3D UNet learns the mapping from geometry to physics. 11 channels at 0.125m resolution. 8.95 billion voxels trained.' },
            { num: '04', title: 'Deploy', desc: 'Integrate via REST API, Python SDK, or native plugins for Isaac Sim, Unity, Unreal, and ROS2.' },
          ].map((step) => (
            <div key={step.num} className="step">
              <div className="step-num">{step.num}</div>
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* WHAT YOU GET - TRANSPARENCY SECTION */}
      <section id="what-you-get" className="section section-gray">
        <div className="section-header" style={{ maxWidth: '700px' }}>
          <h2>What you get (and what you don't)</h2>
          <p>
            We believe in scoped claims. Here's exactly where PhysForm fits in your workflow.
          </p>
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', marginBottom: '48px' }}>
          {/* What PhysForm Provides */}
          <div style={{ background: '#FFF', border: '1px solid #E5E5E5', borderRadius: '12px', padding: '32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22C55E' }} />
              <h3 style={{ fontSize: '18px', fontWeight: '600', margin: 0 }}>What PhysForm Provides</h3>
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {[
                'Physics-labeled training environments (45+ materials, 11 channels)',
                'Cross-platform building generators (Isaac Sim, Unity, Unreal)',
                'Pre-trained encoder for physics prediction (r=0.74 accuracy)',
                'Better priors → faster robot learning in simulation',
                'Standards-based material properties (ASHRAE, ITU-R, ASTM)',
              ].map((item, i) => (
                <li key={i} style={{ display: 'flex', gap: '12px', marginBottom: '12px', fontSize: '14px', color: '#444', lineHeight: '1.6' }}>
                  <span style={{ color: '#22C55E', flexShrink: 0 }}>✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          
          {/* What You Provide */}
          <div style={{ background: '#FFF', border: '1px solid #E5E5E5', borderRadius: '12px', padding: '32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#3B82F6' }} />
              <h3 style={{ fontSize: '18px', fontWeight: '600', margin: 0 }}>What You Provide</h3>
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {[
                'Real-world sensor integration (camera, LiDAR → physics mapping)',
                'Sim-to-real domain adaptation and fine-tuning',
                'Deployment integration for your specific robot/use case',
                'Hardware-specific calibration and testing',
                'Real-world validation in your target environments',
              ].map((item, i) => (
                <li key={i} style={{ display: 'flex', gap: '12px', marginBottom: '12px', fontSize: '14px', color: '#444', lineHeight: '1.6' }}>
                  <span style={{ color: '#3B82F6', flexShrink: 0 }}>→</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        
        {/* Honest Context */}
        <div style={{ background: 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '32px', maxWidth: '800px', margin: '0 auto' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: '#475569' }}>Honest context on our claims</h3>
          <div style={{ display: 'grid', gap: '16px' }}>
            <div style={{ display: 'flex', gap: '12px', fontSize: '14px', color: '#64748B', lineHeight: '1.7' }}>
              <span style={{ color: '#94A3B8', flexShrink: 0 }}>•</span>
              <span><strong style={{ color: '#475569' }}>Stats (73%, 40%, r=0.74)</strong> are from simulation testing in NVIDIA Isaac Sim across 10 diverse building types.</span>
            </div>
            <div style={{ display: 'flex', gap: '12px', fontSize: '14px', color: '#64748B', lineHeight: '1.7' }}>
              <span style={{ color: '#94A3B8', flexShrink: 0 }}>•</span>
              <span><strong style={{ color: '#475569' }}>"Pre-train once, deploy anywhere"</strong> means a better starting point for transfer learning — not zero-shot real-world deployment.</span>
            </div>
            <div style={{ display: 'flex', gap: '12px', fontSize: '14px', color: '#64748B', lineHeight: '1.7' }}>
              <span style={{ color: '#94A3B8', flexShrink: 0 }}>•</span>
              <span><strong style={{ color: '#475569' }}>Sim-to-real transfer</strong> is an active research area. We provide better priors, not a complete solution.</span>
            </div>
            <div style={{ display: 'flex', gap: '12px', fontSize: '14px', color: '#64748B', lineHeight: '1.7' }}>
              <span style={{ color: '#94A3B8', flexShrink: 0 }}>•</span>
              <span><strong style={{ color: '#475569' }}>Building physics prediction</strong> works best for common building types (office, hospital) and may require fine-tuning for novel architectures.</span>
            </div>
          </div>
        </div>
      </section>

      {/* ARCHITECTURE */}
      <section className="section section-sm section-gray">
        <div className="architecture">
          <h2>Where we fit</h2>
          
          <div className="arch-stack">
            <div className="arch-row">
              <span className="arch-row-label">YOUR APPLICATION</span>
              <span className="arch-row-detail">Robotics / AR / Smart Building / Digital Twin</span>
            </div>
            <div className="arch-row highlight">
              <span className="arch-row-label">PHYSFORM LAYER</span>
              <span className="arch-row-detail">RF · Thermal · Acoustic · Friction · 11 Channels</span>
            </div>
            <div className="arch-row">
              <span className="arch-row-label">SIMULATION ENGINE</span>
              <span className="arch-row-detail">Isaac Sim / Unity / Unreal / ROS2 / MATLAB</span>
            </div>
            <div className="arch-row">
              <span className="arch-row-label">BUILDING GEOMETRY</span>
              <span className="arch-row-detail">BIM / Floor Plans / USD</span>
            </div>
          </div>
          
          <p className="arch-footer">We sit between geometry and application. We make buildings readable.</p>
        </div>
      </section>

      {/* TEAM */}
      <section className="section section-sm">
        <div className="team">
          <h2>Built by engineers.</h2>
          <p>We understand both building physics and machine learning.</p>
          
          <div className="team-grid">
            <div className="team-member">
              <div className="team-avatar">👨‍💻</div>
              <div className="team-name">Jake Bienkiewicz</div>
              <div className="team-role">Engineering</div>
            </div>
            <div className="team-member">
              <div className="team-avatar">👩‍💼</div>
              <div className="team-name">Kate Ferschke</div>
              <div className="team-role">Communications</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section section-full section-dark">
        <div className="cta">
          <h2>The physics layer for indoor AI.</h2>
          <p>Early access for teams building with Isaac Sim, Unity, Unreal, ROS2, and more.</p>
          <EmailCapture dark />
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <span className="footer-logo">⬚</span>
            <span>PhysForm</span>
            <span className="footer-copy">© 2026 Building Physics Studio LLC</span>
          </div>
          <div className="footer-links">
            <a href="mailto:jake@physform.com">jake@physform.com</a>
            <a href="/PhysForm_Technical_White_Paper.html">White Paper</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
