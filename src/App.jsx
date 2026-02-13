import React, { useState, useEffect, useRef } from 'react';
import { Check, ChevronRight, Menu, X, Cpu, Glasses, Wifi, ThermometerSun } from 'lucide-react';

// ============================================================================
// BUILDING VISUALIZATION - Simple, Clear
// ============================================================================
function BuildingDiagram({ showPhysics = false }) {
  const canvasRef = useRef(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    
    ctx.fillStyle = '#fafafa';
    ctx.fillRect(0, 0, width, height);
    
    const padding = 40;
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
    
    const signalX = buildingX + buildingW * 0.15;
    const signalY = buildingY + buildingH * 0.25;
    
    if (showPhysics) {
      const signalStrength = [0.95, 0.6, 0.15, 0.5, 0.4, 0.2];
      
      rooms.forEach((room, i) => {
        const rx = buildingX + buildingW * room.x;
        const ry = buildingY + buildingH * room.y;
        const rw = buildingW * room.w;
        const rh = buildingH * room.h;
        
        const signal = signalStrength[i];
        const r = Math.floor(220 * (1 - signal) + 34 * signal);
        const g = Math.floor(80 * (1 - signal) + 197 * signal);
        const b = Math.floor(80 * (1 - signal) + 94 * signal);
        
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.25)`;
        ctx.fillRect(rx + 1, ry + 1, rw - 2, rh - 2);
      });
      
      ctx.beginPath();
      ctx.arc(signalX, signalY, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#0ea5e9';
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '10px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('📡', signalX, signalY + 3);
    }
    
    ctx.strokeStyle = showPhysics ? '#cbd5e1' : '#e2e8f0';
    ctx.lineWidth = 1;
    
    rooms.forEach(room => {
      const rx = buildingX + buildingW * room.x;
      const ry = buildingY + buildingH * room.y;
      const rw = buildingW * room.w;
      const rh = buildingH * room.h;
      
      ctx.strokeRect(rx, ry, rw, rh);
      
      ctx.fillStyle = showPhysics ? '#64748b' : '#94a3b8';
      ctx.font = '11px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText(room.name, rx + rw / 2, ry + rh / 2 + 4);
    });
    
    const walls = [
      { x1: 0.4, y1: 0, x2: 0.4, y2: 0.5, material: 'Concrete', db: '12 dB' },
      { x1: 0.75, y1: 0, x2: 0.75, y2: 1, material: 'Steel Frame', db: '45 dB' },
      { x1: 0, y1: 0.5, x2: 0.75, y2: 0.5, material: 'Drywall', db: '3 dB' },
    ];
    
    walls.forEach(wall => {
      const x1 = buildingX + buildingW * wall.x1;
      const y1 = buildingY + buildingH * wall.y1;
      const x2 = buildingX + buildingW * wall.x2;
      const y2 = buildingY + buildingH * wall.y2;
      
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = wall.material === 'Steel Frame' ? 4 : wall.material === 'Concrete' ? 3 : 2;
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
          ctx.translate(midX + 12, midY);
          ctx.rotate(-Math.PI / 2);
        } else {
          ctx.translate(midX, midY - 8);
        }
        
        ctx.fillStyle = '#fff';
        ctx.fillRect(-24, -10, 48, 20);
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1;
        ctx.strokeRect(-24, -10, 48, 20);
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 10px system-ui';
        ctx.textAlign = 'center';
        ctx.fillText(wall.db, 0, 4);
        ctx.restore();
      }
    });
    
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.strokeRect(buildingX, buildingY, buildingW, buildingH);
    
    if (showPhysics) {
      ctx.fillStyle = '#64748b';
      ctx.font = '11px system-ui';
      ctx.textAlign = 'left';
      ctx.fillText('Signal:', padding, height - 15);
      
      const gradientWidth = 80;
      const gradient = ctx.createLinearGradient(padding + 50, 0, padding + 50 + gradientWidth, 0);
      gradient.addColorStop(0, '#22c55e');
      gradient.addColorStop(1, '#ef4444');
      ctx.fillStyle = gradient;
      ctx.fillRect(padding + 50, height - 24, gradientWidth, 14);
      
      ctx.fillStyle = '#64748b';
      ctx.font = '9px system-ui';
      ctx.fillText('Strong', padding + 52, height - 13);
      ctx.textAlign = 'right';
      ctx.fillText('Dead', padding + 48 + gradientWidth, height - 13);
    }
    
  }, [showPhysics]);
  
  return (
    <canvas 
      ref={canvasRef} 
      width={500} 
      height={340}
      className="building-diagram"
    />
  );
}

// ============================================================================
// EMAIL CAPTURE
// ============================================================================
function EmailCapture() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <div className="email-success">
        <Check size={18} color="#16a34a" />
        <span>Thanks! We'll be in touch.</span>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (email) setSubmitted(true); }} className="email-form">
      <input
        type="email"
        placeholder="you@company.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        className="email-input"
      />
      <button type="submit" className="email-button">
        Get Access <ChevronRight size={16} />
      </button>
    </form>
  );
}

// ============================================================================
// MOBILE NAV
// ============================================================================
function MobileNav({ isOpen, onClose }) {
  if (!isOpen) return null;
  
  return (
    <div className="mobile-nav-overlay" onClick={onClose}>
      <div className="mobile-nav-content" onClick={e => e.stopPropagation()}>
        <button className="mobile-nav-close" onClick={onClose}>
          <X size={24} />
        </button>
        <nav className="mobile-nav-links">
          <a href="#applications" onClick={onClose}>Applications</a>
          <a href="#how-it-works" onClick={onClose}>How It Works</a>
          <a href="/PhysForm_Technical_White_Paper.html" onClick={onClose}>Research</a>
          <a href="mailto:jake@physform.com" className="mobile-nav-contact" onClick={onClose}>Contact</a>
        </nav>
      </div>
    </div>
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
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }
        
        .site {
          background: #fff;
          min-height: 100vh;
          color: #1e293b;
          font-family: system-ui, -apple-system, sans-serif;
          line-height: 1.6;
        }
        
        /* NAV */
        .nav {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 32px;
          max-width: 1100px;
          margin: 0 auto;
        }
        
        .nav-logo {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        
        .nav-logo-icon {
          width: 28px;
          height: 28px;
          border-radius: 6px;
          background: #0f172a;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          font-size: 14px;
        }
        
        .nav-logo-text {
          font-weight: 600;
          font-size: 17px;
        }
        
        .nav-links {
          display: flex;
          align-items: center;
          gap: 28px;
        }
        
        .nav-links a {
          color: #64748b;
          text-decoration: none;
          font-size: 14px;
        }
        
        .nav-links a:hover {
          color: #1e293b;
        }
        
        .nav-contact {
          padding: 8px 16px;
          background: #0f172a;
          color: #fff !important;
          border-radius: 6px;
        }
        
        .nav-mobile-toggle {
          display: none;
          background: none;
          border: none;
          cursor: pointer;
          padding: 8px;
        }
        
        /* MOBILE NAV */
        .mobile-nav-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.5);
          z-index: 100;
        }
        
        .mobile-nav-content {
          position: absolute;
          top: 0;
          right: 0;
          width: 280px;
          height: 100%;
          background: #fff;
          padding: 24px;
        }
        
        .mobile-nav-close {
          position: absolute;
          top: 16px;
          right: 16px;
          background: none;
          border: none;
          cursor: pointer;
          color: #64748b;
        }
        
        .mobile-nav-links {
          display: flex;
          flex-direction: column;
          gap: 24px;
          margin-top: 60px;
        }
        
        .mobile-nav-links a {
          color: #1e293b;
          text-decoration: none;
          font-size: 18px;
          font-weight: 500;
        }
        
        .mobile-nav-contact {
          display: inline-block;
          padding: 12px 24px;
          background: #0f172a;
          color: #fff !important;
          border-radius: 8px;
          text-align: center;
          margin-top: 16px;
        }
        
        /* SECTIONS */
        .section {
          padding: 80px 32px;
          max-width: 1100px;
          margin: 0 auto;
        }
        
        .section-gray {
          background: #f8fafc;
        }
        
        .section-dark {
          background: #0f172a;
          color: #fff;
        }
        
        .section-dark .section-inner {
          max-width: 1100px;
          margin: 0 auto;
        }
        
        /* HERO */
        .hero {
          padding: 60px 32px 80px;
          max-width: 1100px;
          margin: 0 auto;
        }
        
        .hero-content {
          max-width: 600px;
        }
        
        .hero-tag {
          color: #0ea5e9;
          font-size: 14px;
          font-weight: 500;
          margin-bottom: 16px;
        }
        
        .hero-title {
          font-size: 48px;
          font-weight: 700;
          line-height: 1.15;
          margin-bottom: 24px;
          letter-spacing: -1px;
        }
        
        .hero-desc {
          font-size: 18px;
          color: #64748b;
          margin-bottom: 32px;
          max-width: 520px;
        }
        
        .hero-platforms {
          margin-top: 20px;
          font-size: 13px;
          color: #94a3b8;
        }
        
        /* EMAIL FORM */
        .email-form {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }
        
        .email-input {
          padding: 12px 16px;
          background: #fff;
          border: 1px solid #e2e8f0;
          border-radius: 6px;
          color: #1e293b;
          font-size: 15px;
          width: 260px;
          outline: none;
        }
        
        .email-button {
          padding: 12px 24px;
          background: #0f172a;
          color: #fff;
          border: none;
          border-radius: 6px;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          white-space: nowrap;
        }
        
        .email-success {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 14px 20px;
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          border-radius: 8px;
          color: #16a34a;
          font-weight: 500;
        }
        
        /* PROBLEM SECTION */
        .problem-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 48px;
          align-items: center;
        }
        
        .problem-text h2 {
          font-size: 32px;
          font-weight: 600;
          margin-bottom: 16px;
        }
        
        .problem-text p {
          color: #64748b;
          font-size: 17px;
        }
        
        .building-diagram {
          width: 100%;
          max-width: 500px;
          display: block;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          background: #fafafa;
        }
        
        .toggle-buttons {
          margin-top: 16px;
          display: flex;
          gap: 12px;
        }
        
        .toggle-btn {
          padding: 8px 16px;
          border: 1px solid #e2e8f0;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          background: #fff;
          color: #64748b;
        }
        
        .toggle-btn.active {
          background: #0f172a;
          color: #fff;
          border-color: #0f172a;
        }
        
        .explanation h3 {
          font-size: 20px;
          font-weight: 600;
          margin-bottom: 12px;
        }
        
        .explanation p {
          color: #64748b;
          margin-bottom: 20px;
        }
        
        .physics-data {
          padding: 16px 20px;
          background: #fff;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
        }
        
        .physics-data-label {
          font-size: 13px;
          color: #64748b;
          margin-bottom: 8px;
        }
        
        .physics-data code {
          font-family: monospace;
          font-size: 13px;
          color: #1e293b;
          display: block;
          line-height: 1.8;
        }
        
        .physics-data code span {
          color: #94a3b8;
        }
        
        /* APPLICATIONS */
        .section-header {
          max-width: 600px;
          margin-bottom: 48px;
        }
        
        .section-header h2 {
          font-size: 32px;
          font-weight: 600;
          margin-bottom: 16px;
        }
        
        .section-header p {
          color: #64748b;
          font-size: 17px;
        }
        
        .apps-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 24px;
        }
        
        .app-card {
          padding: 28px 24px;
          background: #f8fafc;
          border-radius: 10px;
        }
        
        .app-card svg {
          margin-bottom: 16px;
          color: #0ea5e9;
        }
        
        .app-card h3 {
          font-size: 17px;
          font-weight: 600;
          margin-bottom: 8px;
        }
        
        .app-card p {
          font-size: 14px;
          color: #64748b;
          line-height: 1.5;
        }
        
        /* PROOF */
        .proof-header {
          text-align: center;
          margin-bottom: 48px;
        }
        
        .proof-header h2 {
          font-size: 32px;
          font-weight: 600;
          margin-bottom: 16px;
        }
        
        .proof-header p {
          color: #94a3b8;
          font-size: 17px;
          max-width: 550px;
          margin: 0 auto;
        }
        
        .big-stat {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 48px;
          margin-bottom: 48px;
          flex-wrap: wrap;
        }
        
        .big-stat-item {
          text-align: center;
        }
        
        .big-stat-value {
          font-size: 72px;
          font-weight: 700;
          line-height: 1;
        }
        
        .big-stat-value.highlight {
          color: #0ea5e9;
        }
        
        .big-stat-value.muted {
          color: #475569;
        }
        
        .big-stat-label {
          color: #94a3b8;
          font-size: 14px;
          margin-top: 8px;
        }
        
        .big-stat-vs {
          font-size: 24px;
          color: #475569;
        }
        
        .domains-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
        }
        
        .domain-card {
          padding: 24px 20px;
          background: rgba(255,255,255,0.05);
          border-radius: 10px;
          text-align: center;
        }
        
        .domain-label {
          font-size: 13px;
          font-weight: 500;
          margin-bottom: 8px;
        }
        
        .domain-value {
          font-size: 36px;
          font-weight: 700;
          margin-bottom: 4px;
        }
        
        .domain-metric {
          font-size: 13px;
          color: #94a3b8;
        }
        
        .proof-footer {
          text-align: center;
          margin-top: 32px;
          color: #64748b;
          font-size: 14px;
        }
        
        /* HOW IT WORKS */
        .steps-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 32px;
        }
        
        .step-num {
          font-size: 13px;
          color: #0ea5e9;
          font-weight: 600;
          margin-bottom: 12px;
        }
        
        .step h3 {
          font-size: 18px;
          font-weight: 600;
          margin-bottom: 10px;
        }
        
        .step p {
          font-size: 14px;
          color: #64748b;
          line-height: 1.6;
        }
        
        /* ARCHITECTURE */
        .architecture {
          max-width: 800px;
          margin: 0 auto;
        }
        
        .architecture h2 {
          font-size: 28px;
          font-weight: 600;
          margin-bottom: 32px;
          text-align: center;
        }
        
        .architecture-diagram {
          background: #fff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          overflow: hidden;
          font-size: 14px;
        }
        
        .architecture-row {
          padding: 16px 20px;
          border-bottom: 1px solid #e2e8f0;
          background: #f8fafc;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
        }
        
        .architecture-row:last-child {
          border-bottom: none;
        }
        
        .architecture-row.highlight {
          background: #eff6ff;
        }
        
        .architecture-row-label {
          color: #64748b;
          font-family: monospace;
        }
        
        .architecture-row.highlight .architecture-row-label {
          color: #0ea5e9;
          font-weight: 600;
        }
        
        .architecture-row-detail {
          color: #94a3b8;
          font-family: monospace;
          font-size: 13px;
        }
        
        .architecture-footer {
          text-align: center;
          margin-top: 24px;
          color: #64748b;
          font-size: 15px;
        }
        
        /* TEAM */
        .team {
          max-width: 700px;
          margin: 0 auto;
          text-align: center;
        }
        
        .team h2 {
          font-size: 28px;
          font-weight: 600;
          margin-bottom: 12px;
        }
        
        .team > p {
          color: #64748b;
          font-size: 16px;
          margin-bottom: 40px;
        }
        
        .team-grid {
          display: flex;
          justify-content: center;
          gap: 48px;
          flex-wrap: wrap;
        }
        
        .team-member {
          text-align: center;
        }
        
        .team-avatar {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: #f1f5f9;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 12px;
          font-size: 32px;
        }
        
        .team-name {
          font-weight: 600;
          font-size: 16px;
        }
        
        .team-role {
          color: #64748b;
          font-size: 14px;
        }
        
        /* CTA */
        .cta {
          max-width: 600px;
          margin: 0 auto;
          text-align: center;
        }
        
        .cta h2 {
          font-size: 32px;
          font-weight: 600;
          margin-bottom: 16px;
        }
        
        .cta > p {
          color: #64748b;
          font-size: 17px;
          margin-bottom: 32px;
        }
        
        .cta .email-form {
          justify-content: center;
        }
        
        /* FOOTER */
        .footer {
          padding: 32px;
          border-top: 1px solid #e2e8f0;
        }
        
        .footer-inner {
          max-width: 1100px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 14px;
          color: #64748b;
          flex-wrap: wrap;
          gap: 16px;
        }
        
        .footer-logo {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        
        .footer-logo span:first-child {
          font-size: 16px;
        }
        
        .footer-logo span:last-child {
          font-weight: 600;
          color: #1e293b;
        }
        
        .footer-links {
          display: flex;
          gap: 24px;
        }
        
        .footer-links a {
          color: #64748b;
          text-decoration: none;
        }
        
        .footer-links a:hover {
          color: #1e293b;
        }
        
        /* MOBILE STYLES */
        @media (max-width: 900px) {
          .nav-links {
            display: none;
          }
          
          .nav-mobile-toggle {
            display: block;
          }
          
          .hero-title {
            font-size: 36px;
          }
          
          .hero-desc {
            font-size: 16px;
          }
          
          .problem-grid {
            grid-template-columns: 1fr;
            gap: 32px;
          }
          
          .problem-text {
            order: 1;
          }
          
          .problem-diagram {
            order: 2;
          }
          
          .apps-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          
          .domains-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          
          .steps-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          
          .big-stat-value {
            font-size: 56px;
          }
          
          .section-header h2,
          .problem-text h2 {
            font-size: 28px;
          }
          
          .architecture-row {
            flex-direction: column;
            align-items: flex-start;
            gap: 4px;
          }
          
          .architecture-row-detail {
            font-size: 12px;
          }
        }
        
        @media (max-width: 600px) {
          .nav {
            padding: 16px 20px;
          }
          
          .section {
            padding: 60px 20px;
          }
          
          .hero {
            padding: 40px 20px 60px;
          }
          
          .hero-title {
            font-size: 32px;
          }
          
          .email-form {
            flex-direction: column;
          }
          
          .email-input {
            width: 100%;
          }
          
          .email-button {
            width: 100%;
            justify-content: center;
          }
          
          .apps-grid {
            grid-template-columns: 1fr;
          }
          
          .domains-grid {
            grid-template-columns: 1fr 1fr;
            gap: 12px;
          }
          
          .domain-card {
            padding: 16px 12px;
          }
          
          .domain-value {
            font-size: 28px;
          }
          
          .steps-grid {
            grid-template-columns: 1fr;
            gap: 24px;
          }
          
          .big-stat {
            gap: 24px;
          }
          
          .big-stat-value {
            font-size: 48px;
          }
          
          .team-grid {
            gap: 32px;
          }
          
          .footer-inner {
            flex-direction: column;
            text-align: center;
          }
          
          .footer-links {
            flex-wrap: wrap;
            justify-content: center;
          }
          
          .cta h2 {
            font-size: 28px;
          }
        }
      `}</style>
      
      {/* NAV */}
      <nav className="nav">
        <div className="nav-logo">
          <div className="nav-logo-icon">🏭</div>
          <span className="nav-logo-text">PhysForm</span>
        </div>
        
        <div className="nav-links">
          <a href="#applications">Applications</a>
          <a href="#how-it-works">How It Works</a>
          <a href="/PhysForm_Technical_White_Paper.html">Research</a>
          <a href="mailto:jake@physform.com" className="nav-contact">Contact</a>
        </div>
        
        <button className="nav-mobile-toggle" onClick={() => setMobileNavOpen(true)}>
          <Menu size={24} color="#1e293b" />
        </button>
      </nav>
      
      <MobileNav isOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />

      {/* HERO */}
      <section className="hero">
        <div className="hero-content">
          <p className="hero-tag">The missing layer for indoor AI</p>
          <h1 className="hero-title">Physics infrastructure for spatial AI.</h1>
          <p className="hero-desc">
            We encode RF propagation, thermal properties, and acoustic behavior into synthetic environments. 
            The physics layer your simulation is missing.
          </p>
          <EmailCapture />
          <p className="hero-platforms">Works with Isaac Sim, Unity, Unreal, ROS2, and REST API.</p>
        </div>
      </section>

      {/* THE PROBLEM */}
      <section className="section section-gray">
        <div className="problem-text" style={{ maxWidth: 600, marginBottom: 48 }}>
          <h2>Spatial AI works outdoors. Indoors, it breaks.</h2>
          <p>
            Self-driving cars have GPS and clear sightlines. Indoor systems don't. 
            They face walls that block signals, materials that conduct heat differently, 
            and zones with acoustic constraints. Most simulations ignore this entirely.
          </p>
        </div>
        
        <div className="problem-grid">
          <div className="problem-diagram">
            <BuildingDiagram showPhysics={showPhysics} />
            <div className="toggle-buttons">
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
            <h3>{showPhysics ? "Now your AI can see what's really there." : "This is what most simulations see."}</h3>
            <p>
              {showPhysics 
                ? "RF signal strength mapped per room. Wall attenuation labeled in decibels. Dead zones visible before deployment."
                : "Walls, doors, rooms. Geometry tells you where obstacles are, but nothing about what those materials do to signals, heat, or sound."
              }
            </p>
            
            {showPhysics && (
              <div className="physics-data">
                <div className="physics-data-label">Sample physics data:</div>
                <code>
                  <span>concrete_wall:</span> rf_loss=11.9dB, R=2.5<br/>
                  <span>steel_frame:</span> rf_loss=45.0dB, R=0.3<br/>
                  <span>drywall:</span> rf_loss=2.8dB, R=1.2
                </code>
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
            Any system that operates indoors benefits from understanding building physics. 
            We provide the data layer that makes this possible.
          </p>
        </div>
        
        <div className="apps-grid">
          {[
            { icon: Cpu, title: 'Robotics', desc: 'Train robots that know where signals fail before deployment.' },
            { icon: Glasses, title: 'AR / VR', desc: 'Spatial computing that maintains tracking through walls.' },
            { icon: ThermometerSun, title: 'Smart Buildings', desc: 'HVAC optimization that understands thermal boundaries.' },
            { icon: Wifi, title: 'Network Planning', desc: 'Coverage prediction that accounts for material attenuation.' },
          ].map((app) => (
            <div key={app.title} className="app-card">
              <app.icon size={24} />
              <h3>{app.title}</h3>
              <p>{app.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PROOF */}
      <section className="section section-dark">
        <div className="section-inner">
          <div className="proof-header">
            <h2>Validated in robot navigation.</h2>
            <p>
              We tested physics-informed vs geometry-only training across 12 building types. 
              The physics layer works.
            </p>
          </div>
          
          <div className="big-stat">
            <div className="big-stat-item">
              <div className="big-stat-value highlight">73%</div>
              <div className="big-stat-label">Physics-trained</div>
            </div>
            <div className="big-stat-vs">vs</div>
            <div className="big-stat-item">
              <div className="big-stat-value muted">52%</div>
              <div className="big-stat-label">Geometry only</div>
            </div>
          </div>
          
          <div className="domains-grid">
            {[
              { value: '45%', metric: 'fewer signal drops', domain: 'RF', color: '#0ea5e9' },
              { value: '24%', metric: 'faster navigation', domain: 'Friction', color: '#22c55e' },
              { value: '79%', metric: 'fewer violations', domain: 'Acoustic', color: '#a855f7' },
              { value: '100%', metric: 'vs 0% baseline', domain: 'Thermal', color: '#f97316' },
            ].map(stat => (
              <div key={stat.domain} className="domain-card">
                <div className="domain-label" style={{ color: stat.color }}>{stat.domain}</div>
                <div className="domain-value">{stat.value}</div>
                <div className="domain-metric">{stat.metric}</div>
              </div>
            ))}
          </div>
          
          <p className="proof-footer">
            All results statistically significant (p &lt; 0.001). Tested in NVIDIA Isaac Sim.
          </p>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="section">
        <div className="section-header">
          <h2>How it works</h2>
          <p>
            We label building geometry with physics properties from engineering standards. 
            No expensive simulation. Just validated data.
          </p>
        </div>
        
        <div className="steps-grid">
          {[
            { num: '01', title: 'Generate', desc: '20+ building archetypes. Office, hospital, warehouse, lab. Procedurally generated with realistic floor plans.' },
            { num: '02', title: 'Label', desc: '45+ materials with properties from ASHRAE, ITU-R, and ASTM standards. RF attenuation, thermal conductivity, acoustic absorption.' },
            { num: '03', title: 'Encode', desc: '3D UNet learns the mapping from geometry to physics. 11 channels at 0.125m resolution. 8.95 billion voxels trained.' },
            { num: '04', title: 'Deploy', desc: 'Integrate with Isaac Sim, Unity, Unreal, or ROS2. Train your AI with physics-aware environments.' },
          ].map((step) => (
            <div key={step.num} className="step">
              <div className="step-num">{step.num}</div>
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ARCHITECTURE */}
      <section className="section section-gray">
        <div className="architecture">
          <h2>Where we fit</h2>
          
          <div className="architecture-diagram">
            <div className="architecture-row">
              <span className="architecture-row-label">YOUR APPLICATION</span>
              <span className="architecture-row-detail">Robotics / AR / Smart Building / Digital Twin</span>
            </div>
            <div className="architecture-row highlight">
              <span className="architecture-row-label">PHYSFORM LAYER</span>
              <span className="architecture-row-detail">RF · Thermal · Acoustic · Friction · 11 Channels</span>
            </div>
            <div className="architecture-row">
              <span className="architecture-row-label">SIMULATION ENGINE</span>
              <span className="architecture-row-detail">Isaac Sim / Unity / Unreal / ROS2</span>
            </div>
            <div className="architecture-row">
              <span className="architecture-row-label">BUILDING GEOMETRY</span>
              <span className="architecture-row-detail">BIM / Floor Plans / USD</span>
            </div>
          </div>
          
          <p className="architecture-footer">
            We sit between geometry and application. We make buildings readable.
          </p>
        </div>
      </section>

      {/* TEAM */}
      <section className="section">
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
              <div className="team-name">Lydia Bienkiewicz</div>
              <div className="team-role">Communications</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section section-gray">
        <div className="cta">
          <h2>The physics layer for indoor AI.</h2>
          <p>Early access for teams building with NVIDIA Isaac Sim.</p>
          <EmailCapture />
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-logo">
            <span>🏭</span>
            <span>PhysForm</span>
          </div>
          <div>© 2026 Building Physics Studio LLC</div>
          <div className="footer-links">
            <a href="mailto:jake@physform.com">jake@physform.com</a>
            <a href="/PhysForm_Technical_White_Paper.html">White Paper</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
