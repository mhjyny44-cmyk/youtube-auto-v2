import React, {useEffect, useState} from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  staticFile,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  delayRender,
  continueRender,
} from 'remotion';
import '@fontsource/cairo/arabic-700.css';
import '@fontsource/cairo/arabic-900.css';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
const stripDiacritics = (txt) => (txt || '').replace(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g, '');

/* =========================================================
   1. محرك خلفيات الكوميك والكرتون 2D (Khaam + Yalla)
========================================================= */
const SvgBackground = ({type, progress, index}) => {
  switch (type) {
    case 'dawn': {
      const lightMove = interpolate(progress, [0, 1], [-20, 20], clamp);
      return (
        <AbsoluteFill style={{background: 'linear-gradient(180deg, #090d16 0%, #1e1b4b 45%, #7c2d12 85%, #b45309 100%)'}}>
          <svg width="100%" height="100%" viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice">
            {/* هلال الفجر */}
            <path d="M820,240 A60,60 0 1,0 870,330 A48,48 0 1,1 820,240 Z" fill="#fef08a" opacity="0.9" />
            <circle cx="840" cy="285" r="80" fill="#fde047" opacity="0.15" />
            {/* نجوم الفجر الخافتة */}
            {[...Array(12)].map((_, i) => (
              <circle key={i} cx={(i * 97 + 50) % 1000} cy={(i * 63 + 120) % 500} r={i % 2 === 0 ? 3 : 2} fill="#fff" opacity={0.6 + (i % 4) * 0.1} />
            ))}
            {/* ظلال مباني الحارة وسكون الفجر */}
            <rect x="0" y="580" width="280" height="800" fill="#0f172a" stroke="#020617" strokeWidth="8" />
            <rect x="250" y="460" width="320" height="920" fill="#1e293b" stroke="#020617" strokeWidth="8" />
            <rect x="540" y="540" width="290" height="840" fill="#0f172a" stroke="#020617" strokeWidth="8" />
            <rect x="800" y="500" width="280" height="880" fill="#1e293b" stroke="#020617" strokeWidth="8" />
            {/* نوافذ صفراء مضيئة خافتة */}
            <rect x="310" y="520" width="55" height="65" rx="6" fill="#fef08a" opacity="0.75" />
            <rect x="610" y="620" width="50" height="60" rx="6" fill="#fef08a" opacity="0.6" />
            {/* عمود إنارة الشارع الخافت */}
            <g transform={`translate(${160 + lightMove}, 0)`}>
              <line x1="160" y1="850" x2="160" y2="1300" stroke="#334155" strokeWidth="14" strokeLinecap="round" />
              <path d="M120,850 Q160,820 200,850" fill="none" stroke="#334155" strokeWidth="14" strokeLinecap="round" />
              <polygon points="130,850 190,850 210,875 110,875" fill="#cbd5e1" />
              <circle cx="160" cy="885" r="22" fill="#fef08a" />
              <polygon points="160,890 30,1400 290,1400" fill="rgba(254, 240, 138, 0.18)" />
            </g>
            {/* أرضية الشارع والرصيف */}
            <rect x="0" y="1320" width="1080" height="100" fill="#334155" stroke="#0f172a" strokeWidth="8" />
            <rect x="0" y="1420" width="1080" height="500" fill="#1e293b" />
          </svg>
        </AbsoluteFill>
      );
    }
    case 'alley': {
      return (
        <AbsoluteFill style={{background: 'linear-gradient(180deg, #111827 0%, #1f2937 60%, #374151 100%)'}}>
          <svg width="100%" height="100%" viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice">
            {/* جدار الزقاق الحجري */}
            {[...Array(14)].map((_, r) => (
              <g key={r}>
                {[...Array(6)].map((_, c) => (
                  <rect key={c} x={c * 200 + (r % 2 === 0 ? 0 : -100)} y={r * 110 + 200} width="190" height="95" rx="8" fill={r % 3 === 0 ? "#1f2937" : "#111827"} stroke="#030712" strokeWidth="6" />
                ))}
              </g>
            ))}
            {/* صندوق القمامة وبرميل الحارة المشهور */}
            <rect x="720" y="1100" width="280" height="360" rx="16" fill="#475569" stroke="#0f172a" strokeWidth="10" />
            <line x1="720" y1="1180" x2="1000" y2="1180" stroke="#0f172a" strokeWidth="8" />
            <line x1="720" y1="1270" x2="1000" y2="1270" stroke="#0f172a" strokeWidth="8" />
            <rect x="700" y="1080" width="320" height="35" rx="10" fill="#64748b" stroke="#0f172a" strokeWidth="8" />
            {/* مصباح جداري يلقي ظلالاً درامية */}
            <circle cx="240" cy="650" r="26" fill="#f59e0b" />
            <circle cx="240" cy="650" r="55" fill="rgba(245, 158, 11, 0.25)" />
            <rect x="200" y="610" width="80" height="40" rx="8" fill="#0f172a" />
            <line x1="240" y1="650" x2="180" y2="750" stroke="#0f172a" strokeWidth="8" strokeLinecap="round" />
            <rect x="0" y="1450" width="1080" height="470" fill="#0f172a" />
          </svg>
        </AbsoluteFill>
      );
    }
    case 'street': {
      const carX = interpolate(progress, [0, 1], [-250, 1250], clamp);
      return (
        <AbsoluteFill style={{background: 'linear-gradient(180deg, #fef08a 0%, #fed7aa 40%, #94a3b8 40%, #475569 100%)'}}>
          <svg width="100%" height="100%" viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice">
            <circle cx="880" cy="280" r="90" fill="#f59e0b" opacity="0.9" />
            <circle cx="880" cy="280" r="130" fill="#fde047" opacity="0.3" />
            <rect x="30" y="480" width="190" height="670" fill="#cbd5e1" stroke="#1e293b" strokeWidth="8" />
            <rect x="240" y="400" width="230" height="750" fill="#94a3b8" stroke="#1e293b" strokeWidth="8" />
            <rect x="490" y="520" width="190" height="630" fill="#f8fafc" stroke="#1e293b" strokeWidth="8" />
            <rect x="700" y="440" width="220" height="710" fill="#cbd5e1" stroke="#1e293b" strokeWidth="8" />
            <rect x="935" y="500" width="135" height="650" fill="#94a3b8" stroke="#1e293b" strokeWidth="8" />
            <rect x="0" y="1150" width="1080" height="120" fill="#e2e8f0" stroke="#1e293b" strokeWidth="8" />
            <rect x="0" y="1270" width="1080" height="650" fill="#334155" />
            {[...Array(6)].map((_, i) => (
              <rect key={i} x={i * 200 + 40} y="1540" width="110" height="24" rx="8" fill="#fef08a" />
            ))}
            <g transform={`translate(${carX}, 1450)`}>
              <rect x="0" y="30" width="160" height="60" rx="16" fill="#ef4444" stroke="#000" strokeWidth="7" />
              <polygon points="30,30 55,0 125,0 145,30" fill="#fca5a5" stroke="#000" strokeWidth="7" />
              <circle cx="40" cy="90" r="22" fill="#0f172a" stroke="#fff" strokeWidth="6" />
              <circle cx="120" cy="90" r="22" fill="#0f172a" stroke="#fff" strokeWidth="6" />
            </g>
          </svg>
        </AbsoluteFill>
      );
    }
    case 'vault': {
      return (
        <AbsoluteFill style={{background: 'linear-gradient(180deg, #1e1b4b 0%, #312e81 60%, #4338ca 100%)'}}>
          <svg width="100%" height="100%" viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice">
            <rect x="100" y="300" width="880" height="900" rx="30" fill="#1e293b" stroke="#cbd5e1" strokeWidth="12" />
            <circle cx="540" cy="750" r="260" fill="#334155" stroke="#e2e8f0" strokeWidth="14" />
            <circle cx="540" cy="750" r="80" fill="#f59e0b" stroke="#000" strokeWidth="8" />
            {[...Array(8)].map((_, i) => (
              <line key={i} x1="540" y1="750" x2={540 + 200 * Math.cos(i * Math.PI / 4)} y2={750 + 200 * Math.sin(i * Math.PI / 4)} stroke="#e2e8f0" strokeWidth="10" strokeLinecap="round" />
            ))}
          </svg>
        </AbsoluteFill>
      );
    }
    case 'comic':
    default: {
      return (
        <AbsoluteFill style={{background: '#fefce8'}}>
          <svg width="100%" height="100%" viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice">
            <pattern id="halftone" width="40" height="40" patternUnits="userSpaceOnUse">
              <circle cx="20" cy="20" r="4.5" fill="rgba(234, 179, 8, 0.28)" />
            </pattern>
            <rect width="100%" height="100%" fill="url(#halftone)" />
            <g opacity="0.15" transform="translate(540, 960)">
              {[...Array(24)].map((_, i) => (
                <polygon key={i} points="0,0 2000,-140 2000,140" fill="#f59e0b" transform={`rotate(${i * 15})`} />
              ))}
            </g>
            <rect x="30" y="30" width="1020" height="1860" rx="24" fill="none" stroke="#1c1917" strokeWidth="10" />
            <rect x="45" y="45" width="990" height="1830" rx="16" fill="none" stroke="#ca8a04" strokeWidth="3" />
          </svg>
        </AbsoluteFill>
      );
    }
  }
};

/* =========================================================
   2. محرك الملصقات المنبثقة المرنة (Khaam Props Engine)
========================================================= */
const StickerProp = ({prop, progress}) => {
  if (!prop) return null;

  const renderIcon = () => {
    switch (prop) {
      case 'cat':
        return (
          <g>
            {/* رأس القطة مع أذنين حادتين وشارب */}
            <circle cx="100" cy="110" r="55" fill="#f97316" stroke="#000" strokeWidth="7" />
            <polygon points="55,80 40,30 85,65" fill="#ea580c" stroke="#000" strokeWidth="7" strokeLinejoin="round" />
            <polygon points="145,80 160,30 115,65" fill="#ea580c" stroke="#000" strokeWidth="7" strokeLinejoin="round" />
            {/* عيون خضراء متوهجة وذكية */}
            <ellipse cx="80" cy="105" rx="14" ry="18" fill="#4ade80" stroke="#000" strokeWidth="4" />
            <ellipse cx="120" cy="105" rx="14" ry="18" fill="#4ade80" stroke="#000" strokeWidth="4" />
            <ellipse cx="80" cy="105" rx="4" ry="14" fill="#000" />
            <ellipse cx="120" cy="105" rx="4" ry="14" fill="#000" />
            {/* أنف وفم وشارب القط */}
            <polygon points="95,122 105,122 100,128" fill="#fb7185" />
            <path d="M92,132 Q100,138 108,132" fill="none" stroke="#000" strokeWidth="4" strokeLinecap="round" />
            <line x1="50" y1="120" x2="15" y2="115" stroke="#000" strokeWidth="4" strokeLinecap="round" />
            <line x1="50" y1="128" x2="18" y2="132" stroke="#000" strokeWidth="4" strokeLinecap="round" />
            <line x1="150" y1="120" x2="185" y2="115" stroke="#000" strokeWidth="4" strokeLinecap="round" />
            <line x1="150" y1="128" x2="182" y2="132" stroke="#000" strokeWidth="4" strokeLinecap="round" />
          </g>
        );
      case 'glowing_eyes':
        return (
          <g>
            <rect x="10" y="40" width="180" height="120" rx="24" fill="#090d16" stroke="#38bdf8" strokeWidth="6" />
            <ellipse cx="65" cy="100" rx="24" ry="30" fill="#facc15" />
            <ellipse cx="135" cy="100" rx="24" ry="30" fill="#facc15" />
            <ellipse cx="65" cy="100" rx="6" ry="24" fill="#020617" />
            <ellipse cx="135" cy="100" rx="6" ry="24" fill="#020617" />
            <circle cx="58" cy="90" r="5" fill="#ffffff" />
            <circle cx="128" cy="90" r="5" fill="#ffffff" />
          </g>
        );
      case 'crescent_moon':
        return (
          <g>
            <circle cx="100" cy="100" r="70" fill="#fef08a" stroke="#ca8a04" strokeWidth="6" />
            <circle cx="130" cy="90" r="65" fill="#1e1b4b" />
            <polygon points="55,60 60,75 75,75 62,85 67,100 55,90 43,100 48,85 35,75 50,75" fill="#fde047" />
          </g>
        );
      case 'money_stack':
        return (
          <g>
            <rect x="25" y="65" width="170" height="95" rx="14" fill="#16a34a" stroke="#14532d" strokeWidth="7" />
            <rect x="15" y="45" width="170" height="95" rx="14" fill="#22c55e" stroke="#14532d" strokeWidth="7" />
            <rect x="5" y="25" width="170" height="95" rx="14" fill="#4ade80" stroke="#14532d" strokeWidth="7" />
            <circle cx="90" cy="72" r="24" fill="#fef08a" stroke="#14532d" strokeWidth="5" />
            <text x="90" y="82" fontSize="32" fontWeight="900" fill="#14532d" textAnchor="middle">$</text>
          </g>
        );
      case 'lock':
        return (
          <g>
            <path d="M50,75 V45 A35,35 0 0,1 120,45 V75" fill="none" stroke="#64748b" strokeWidth="18" strokeLinecap="round" />
            <rect x="25" y="75" width="120" height="100" rx="20" fill="#facc15" stroke="#854d0e" strokeWidth="8" />
            <circle cx="85" cy="120" r="12" fill="#78350f" />
            <rect x="81" y="120" width="8" height="24" fill="#78350f" />
          </g>
        );
      case 'clock':
        return (
          <g>
            <circle cx="90" cy="90" r="70" fill="#f8fafc" stroke="#0f172a" strokeWidth="9" />
            <polyline points="90,45 90,90 125,90" fill="none" stroke="#ef4444" strokeWidth="8" strokeLinecap="round" />
            <circle cx="90" cy="90" r="8" fill="#0f172a" />
          </g>
        );
      case 'green_check':
        return (
          <g>
            <circle cx="90" cy="90" r="75" fill="#22c55e" stroke="#166534" strokeWidth="8" />
            <polyline points="45,95 75,125 135,55" fill="none" stroke="#ffffff" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      case 'phone':
      default:
        return (
          <g>
            <rect x="45" y="20" width="95" height="160" rx="18" fill="#1e293b" stroke="#0f172a" strokeWidth="7" />
            <rect x="55" y="38" width="75" height="120" rx="8" fill="#38bdf8" />
            <circle cx="92" cy="168" r="6" fill="#94a3b8" />
            <circle cx="92" cy="75" r="16" fill="#ef4444" />
            <text x="92" y="81" fontSize="18" fontWeight="900" fill="#fff" textAnchor="middle">!</text>
          </g>
        );
    }
  };

  return (
    <div
      style={{
        position: 'absolute',
        top: '22%',
        right: '8%',
        width: 200,
        height: 200,
        transform: `scale(${progress}) rotate(${(1 - progress) * 15}deg)`,
        filter: 'drop-shadow(0 15px 25px rgba(0,0,0,0.35)) drop-shadow(0 0 0 8px #ffffff)',
        zIndex: 35,
        pointerEvents: 'none',
      }}
    >
      <svg width="200" height="200" viewBox="0 0 200 200" style={{overflow: 'visible'}}>
        {renderIcon()}
      </svg>
    </div>
  );
};

/* =========================================================
   3. محرك الستيكمان التعبيري 2D (Khaam P9 & P10)
========================================================= */
const SvgStickman = ({expression = 'happy', pose = 'explain', frame}) => {
  const speechMouth = Math.sin(frame / 2.5) * 5;
  const breathing = Math.sin(frame / 8) * 4;
  const jitter = expression === 'scared' ? Math.sin(frame * 1.6) * 4 : 0;

  const renderFace = () => {
    switch (expression) {
      case 'shocked':
        return (
          <g>
            <line x1="155" y1="85" x2="185" y2="75" stroke="#000" strokeWidth="6" strokeLinecap="round" />
            <line x1="215" y1="75" x2="245" y2="85" stroke="#000" strokeWidth="6" strokeLinecap="round" />
            <circle cx="175" cy="120" r="20" fill="#fff" stroke="#000" strokeWidth="5" />
            <circle cx="225" cy="120" r="20" fill="#fff" stroke="#000" strokeWidth="5" />
            <circle cx="175" cy="120" r="7" fill="#000" />
            <circle cx="225" cy="120" r="7" fill="#000" />
            <ellipse cx="200" cy="175" rx="18" ry={25 + speechMouth} fill="#000" />
            <path d="M190,190 Q200,180 210,190" fill="#ef4444" />
          </g>
        );
      case 'scared':
        return (
          <g>
            <path d="M160,105 Q175,90 190,105" fill="none" stroke="#000" strokeWidth="5" strokeLinecap="round" />
            <path d="M210,105 Q225,90 240,105" fill="none" stroke="#000" strokeWidth="5" strokeLinecap="round" />
            <circle cx="175" cy="128" r="7" fill="#000" />
            <circle cx="225" cy="128" r="7" fill="#000" />
            <path d="M175,175 Q185,165 195,175 T215,175 T225,175" fill="none" stroke="#000" strokeWidth="5" strokeLinecap="round" />
            <path d="M245,110 C245,110 255,125 255,135 A8,8 0 0,1 239,135 C239,125 245,110 245,110 Z" fill="#38bdf8" />
          </g>
        );
      case 'confident':
        return (
          <g>
            <polygon points="155,110 195,110 185,140 155,135" fill="#0f172a" />
            <polygon points="205,110 245,110 245,135 215,140" fill="#0f172a" />
            <line x1="195" y1="115" x2="205" y2="115" stroke="#0f172a" strokeWidth="5" />
            <path d="M178,165 Q205,185 228,160" fill="none" stroke="#000" strokeWidth="6" strokeLinecap="round" />
          </g>
        );
      case 'thinking':
        return (
          <g>
            <circle cx="178" cy="118" r="10" fill="#000" />
            <circle cx="228" cy="118" r="10" fill="#000" />
            <circle cx="181" cy="115" r="3" fill="#fff" />
            <circle cx="231" cy="115" r="3" fill="#fff" />
            <path d="M185,170 Q205,175 220,160" fill="none" stroke="#000" strokeWidth="6" strokeLinecap="round" />
            <circle cx="255" cy="85" r="7" fill="#cbd5e1" />
            <circle cx="275" cy="65" r="12" fill="#cbd5e1" />
            <circle cx="305" cy="45" r="18" fill="#fef08a" stroke="#ca8a04" strokeWidth="3" />
            <text x="305" y="52" fontSize="20" fontWeight="900" fill="#ca8a04" textAnchor="middle">?</text>
          </g>
        );
      case 'happy':
      default:
        return (
          <g>
            <circle cx="175" cy="125" r="10" fill="#000" />
            <circle cx="225" cy="125" r="10" fill="#000" />
            <circle cx="178" cy="122" r="3" fill="#fff" />
            <circle cx="228" cy="122" r="3" fill="#fff" />
            <ellipse cx="155" cy="145" rx="10" ry="6" fill="#fca5a5" opacity="0.6" />
            <ellipse cx="245" cy="145" rx="10" ry="6" fill="#fca5a5" opacity="0.6" />
            <path d={`M175,158 Q200,${188 + speechMouth} 225,158`} fill="#000" stroke="#000" strokeWidth="5" strokeLinecap="round" />
          </g>
        );
    }
  };

  const renderLimbs = () => {
    switch (pose) {
      case 'point':
        return (
          <g>
            <path d="M185,250 L140,290 L165,320" fill="none" stroke="#000" strokeWidth="13" strokeLinecap="round" />
            <path d="M215,250 L280,230 L360,190" fill="none" stroke="#000" strokeWidth="13" strokeLinecap="round" />
            <circle cx="365" cy="187" r="8" fill="#000" />
            <line x1="200" y1="370" x2="160" y2="500" stroke="#000" strokeWidth="14" strokeLinecap="round" />
            <line x1="200" y1="370" x2="240" y2="500" stroke="#000" strokeWidth="14" strokeLinecap="round" />
          </g>
        );
      case 'run': {
        const legSwing = Math.sin(frame / 2.2) * 38;
        return (
          <g>
            <path d={`M185,250 L${130 - legSwing},280 L${110 - legSwing},340`} fill="none" stroke="#000" strokeWidth="13" strokeLinecap="round" />
            <path d={`M215,250 L${270 + legSwing},270 L${310 + legSwing},250`} fill="none" stroke="#000" strokeWidth="13" strokeLinecap="round" />
            <path d={`M200,370 L${150 - legSwing},430 L${120 - legSwing * 1.3},500`} fill="none" stroke="#000" strokeWidth="14" strokeLinecap="round" />
            <path d={`M200,370 L${250 + legSwing},430 L${280 + legSwing * 1.3},500`} fill="none" stroke="#000" strokeWidth="14" strokeLinecap="round" />
          </g>
        );
      }
      case 'hands_up':
        return (
          <g>
            <path d="M185,250 L130,200 L110,130" fill="none" stroke="#000" strokeWidth="13" strokeLinecap="round" />
            <path d="M215,250 L270,200 L290,130" fill="none" stroke="#000" strokeWidth="13" strokeLinecap="round" />
            <line x1="200" y1="370" x2="150" y2="500" stroke="#000" strokeWidth="14" strokeLinecap="round" />
            <line x1="200" y1="370" x2="250" y2="500" stroke="#000" strokeWidth="14" strokeLinecap="round" />
          </g>
        );
      case 'explain':
      default: {
        const handMove = Math.sin(frame / 4) * 16;
        return (
          <g>
            <path d={`M215,250 L275,${270 + handMove} L325,${240 + handMove}`} fill="none" stroke="#000" strokeWidth="13" strokeLinecap="round" />
            <path d="M185,250 L140,290 L120,330" fill="none" stroke="#000" strokeWidth="13" strokeLinecap="round" />
            <line x1="200" y1="370" x2="175" y2="500" stroke="#000" strokeWidth="14" strokeLinecap="round" />
            <line x1="200" y1="370" x2="225" y2="500" stroke="#000" strokeWidth="14" strokeLinecap="round" />
          </g>
        );
      }
    }
  };

  return (
    <svg
      width="420"
      height="540"
      viewBox="0 0 420 540"
      style={{
        overflow: 'visible',
        filter: 'drop-shadow(0 14px 28px rgba(0,0,0,0.3))',
        transform: `translate(${jitter}px, ${breathing}px)`,
      }}
    >
      <ellipse cx="200" cy="515" rx="80" ry="16" fill="rgba(0,0,0,0.18)" />
      <line x1="200" y1="200" x2="200" y2="370" stroke="#000" strokeWidth="15" strokeLinecap="round" />
      {renderLimbs()}
      <circle cx="200" cy="140" r="65" fill="#ffffff" stroke="#000000" strokeWidth="10" />
      {renderFace()}
    </svg>
  );
};

/* =========================================================
   4. شريط التقدم العلوي (P11)
========================================================= */
const TopProgressBar = ({totalFrames}) => {
  const f = useCurrentFrame();
  const progress = interpolate(f, [0, totalFrames], [0, 100], clamp);
  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: 7,
        background: 'rgba(0, 0, 0, 0.3)',
        zIndex: 100,
      }}
    >
      <div
        style={{
          width: `${progress}%`,
          height: '100%',
          background: 'linear-gradient(90deg, #f59e0b, #ef4444, #22c55e)',
          boxShadow: '0 0 14px rgba(245, 158, 11, 0.9)',
        }}
      />
    </div>
  );
};

/* =========================================================
   5. شارة التأثير المركزي النظيفة (P5 Impact Badge)
========================================================= */
const CenterImpactBadge = ({word, tall}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (!word) return null;

  const cleanBadge = stripDiacritics(word);
  const pop = spring({frame: f, fps, config: {damping: 10, mass: 0.5, stiffness: 220}});
  const opacity = interpolate(f, [0, 8, 38, 48], [0, 1, 1, 0], clamp);
  if (opacity <= 0.01) return null;

  return (
    <div
      dir="rtl"
      style={{
        position: 'absolute',
        top: tall ? '18%' : '15%',
        left: '50%',
        transform: `translate(-50%, -50%) scale(${pop})`,
        opacity,
        zIndex: 40,
        textAlign: 'center',
        pointerEvents: 'none',
      }}
    >
      <span
        style={{
          fontFamily: 'Cairo, sans-serif',
          fontSize: tall ? 44 : 36,
          fontWeight: 900,
          color: '#ffffff',
          background: '#ef4444',
          padding: '8px 30px',
          borderRadius: '18px',
          border: '4px solid #ffffff',
          boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
        }}
      >
        {cleanBadge}
      </span>
    </div>
  );
};

/* =========================================================
   6. شخصية الراوي (أبو ثوب) - تظهر 2-3 ثوانٍ فقط ثم تختفي (P12)
========================================================= */
const ChannelCharacter = ({pose, tall}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const visibleFrames = Math.round(fps * 2.5); // 2.5 ثانية فقط بدقة هندسية

  if (f > visibleFrames) return null;

  const enter = spring({frame: f, fps, config: {damping: 12, mass: 0.6}});
  const exitProgress = interpolate(f, [visibleFrames - 15, visibleFrames], [0, 1], clamp);
  const translateY = (1 - enter) * 120 + exitProgress * 220;
  const opacity = 1 - exitProgress;
  const width = tall ? 330 : 250;

  return (
    <div
      style={{
        position: 'absolute',
        left: tall ? 15 : 40,
        bottom: tall ? 360 : 35,
        width,
        transform: `translateY(${translateY}px) scale(${enter * (1 - exitProgress * 0.15)})`,
        transformOrigin: 'bottom left',
        opacity,
        zIndex: 42,
        filter: 'drop-shadow(0 16px 32px rgba(0,0,0,0.65))',
        pointerEvents: 'none',
      }}
    >
      <Img
        src={staticFile(pose || 'character.png')}
        style={{width: '100%', height: 'auto', display: 'block'}}
      />
    </div>
  );
};

/* =========================================================
   7. ترويسة اللقطة الكرتونية (Scene Header)
========================================================= */
const SceneHeader = ({title, tall}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame: f, fps, config: {damping: 12, stiffness: 180}});
  if (!title) return null;

  return (
    <div
      dir="rtl"
      style={{
        position: 'absolute',
        top: tall ? 45 : 25,
        right: tall ? 25 : 35,
        transform: `scale(${pop})`,
        transformOrigin: 'top right',
        background: '#ffffff',
        border: '3px solid #1c1917',
        borderRadius: '16px',
        padding: tall ? '8px 24px' : '6px 18px',
        boxShadow: '0 8px 20px rgba(0,0,0,0.3)',
        zIndex: 44,
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}
    >
      <span style={{fontSize: tall ? 24 : 20}}>🐈</span>
      <span
        style={{
          fontSize: tall ? 26 : 21,
          fontWeight: 900,
          color: '#1c1917',
          fontFamily: 'Cairo, sans-serif',
        }}
      >
        {stripDiacritics(title)}
      </span>
    </div>
  );
};

/* =========================================================
   8. الكابشن العربي المضيء كلمة بكلمة (P6 Word-Lit Caption)
========================================================= */
const WordLitCaption = ({words, tall}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const currentTime = f / fps;

  if (!words || words.length === 0) return null;
  const wordsPerLine = tall ? 6 : 9;

  let activeIndex = -1;
  for (let i = 0; i < words.length; i++) {
    if (currentTime >= words[i].s && currentTime <= words[i].e + 0.08) {
      activeIndex = i;
      break;
    }
  }
  if (activeIndex === -1) {
    for (let i = words.length - 1; i >= 0; i--) {
      if (currentTime > words[i].e) {
        activeIndex = i;
        break;
      }
    }
    if (activeIndex === -1 && words.length > 0) {
      activeIndex = 0;
    }
  }

  const chunkStart = Math.floor(Math.max(0, activeIndex) / wordsPerLine) * wordsPerLine;
  const currentChunk = words.slice(chunkStart, chunkStart + wordsPerLine);

  return (
    <div
      dir="rtl"
      style={{
        position: 'absolute',
        bottom: tall ? 170 : 45,
        left: tall ? 20 : 280,
        right: tall ? 20 : 40,
        zIndex: 45,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          background: 'rgba(15, 23, 42, 0.92)',
          backdropFilter: 'blur(10px)',
          border: '3px solid #facc15',
          borderRadius: tall ? 24 : 18,
          padding: tall ? '18px 24px' : '12px 28px',
          boxShadow: '0 12px 35px rgba(0,0,0,0.65)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: tall ? '10px 14px' : '8px 14px',
          fontFamily: 'Cairo, sans-serif',
          fontFeatureSettings: '"liga" 1, "calt" 1',
        }}
      >
        {currentChunk.map((w, idx) => {
          const realIdx = chunkStart + idx;
          const isCurrent = currentTime >= w.s && currentTime <= w.e + 0.08;
          const isPast = currentTime > w.e + 0.08;

          let color = 'rgba(255, 255, 255, 0.45)';
          let scale = 1.0;
          let textShadow = '0 2px 4px rgba(0,0,0,0.8)';

          if (isCurrent) {
            color = '#fde047';
            scale = 1.18;
            textShadow = '0 0 16px rgba(253, 224, 71, 0.95), 0 2px 8px rgba(0,0,0,0.9)';
          } else if (isPast) {
            color = '#ffffff';
          }

          return (
            <span
              key={realIdx}
              style={{
                color,
                fontSize: tall ? 42 : 34,
                fontWeight: 900,
                transform: `scale(${scale})`,
                transition: 'transform 0.05s ease, color 0.05s ease',
                display: 'inline-block',
                textShadow,
                lineHeight: 1.35,
              }}
            >
              {stripDiacritics(w.w)}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/* =========================================================
   9. المكون الرئيسي للفيديو (Video Main Component)
========================================================= */
export const Video = ({data, scenes, tall: isTallProp}) => {
  const {width, height, durationInFrames, fps} = useVideoConfig();
  const tall = isTallProp !== undefined ? isTallProp : height > width;
  const [handle] = useState(() => delayRender('fonts'));

  useEffect(() => {
    Promise.all(['700', '900'].map((w) => document.fonts.load(`${w} 40px Cairo`, 'عربي')))
      .then(() => continueRender(handle))
      .catch(() => continueRender(handle));
  }, [handle]);

  let from = 0;
  const posesList = ['character.png', 'char_point.png', 'char_shock.png', 'char_explain.png'];

  return (
    <AbsoluteFill style={{background: '#090d16', fontFamily: 'Cairo, sans-serif', overflow: 'hidden'}}>
      <TopProgressBar totalFrames={durationInFrames} />
      <Audio src={staticFile('music.mp3')} volume={0.08} loop />

      {scenes.map((sc, index) => {
        const offset = from;
        from += sc.frames;
        const showCharacter = Boolean(sc.show_character);
        const chassPose = posesList[index % posesList.length];

        return (
          <Sequence key={sc.id || index} from={offset} durationInFrames={sc.frames}>
            <SceneView sc={sc} index={index} tall={tall} showCharacter={showCharacter} chassPose={chassPose} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

const SceneView = ({sc, index, tall, showCharacter, chassPose}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const totalFrames = Math.max(1, sc.frames || 90);
  const progress = f / totalFrames;

  // P4: الكاميرا الحية المستمرة بنعومة هندسية وزوايا متغيرة تمنع التكرار البصري
  const camAngles = [
    {scaleStart: 1.0, scaleEnd: 1.09, panStartX: -20, panEndX: 20},
    {scaleStart: 1.08, scaleEnd: 1.0, panStartX: 20, panEndX: -20},
    {scaleStart: 1.02, scaleEnd: 1.10, panStartX: 0, panEndX: 0},
    {scaleStart: 1.06, scaleEnd: 1.02, panStartX: -15, panEndX: 15},
  ];
  const currentAngle = camAngles[index % camAngles.length];

  const camScale = interpolate(f, [0, totalFrames], [currentAngle.scaleStart, currentAngle.scaleEnd], clamp);
  const camPanX = interpolate(f, [0, totalFrames], [currentAngle.panStartX, currentAngle.panEndX], clamp);
  const propSpring = spring({frame: f, fps, config: {damping: 10, mass: 0.5, stiffness: 200}});

  return (
    <AbsoluteFill style={{transform: `scale(${camScale}) translate(${camPanX}px, 0px)`}}>
      <SvgBackground type={sc.background_type || 'dawn'} progress={progress} index={index} />

      <div
        style={{
          position: 'absolute',
          bottom: tall ? '24%' : '14%',
          left: tall ? '50%' : '52%',
          transform: 'translateX(-50%)',
          zIndex: 30,
        }}
      >
        <SvgStickman
          expression={sc.expression || 'happy'}
          pose={sc.pose || 'explain'}
          frame={f}
        />
      </div>

      {sc.prop_icon && <StickerProp prop={sc.prop_icon} progress={propSpring} />}

      <SceneHeader title={sc.header} tall={tall} />
      <CenterImpactBadge word={sc.center_word} tall={tall} />

      {showCharacter && <ChannelCharacter pose={chassPose} tall={tall} />}

      <WordLitCaption words={sc.words || []} tall={tall} />

      {sc.sfx && <Audio src={staticFile(sc.sfx)} volume={0.8} />}
      {sc.audio && <Audio src={staticFile(sc.audio)} volume={1.0} />}
    </AbsoluteFill>
  );
};
