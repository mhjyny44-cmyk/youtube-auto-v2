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
   1. محرك خلفيات الكوميك والكرتون 2D الغنية بالألوان
========================================================= */
const SvgBackground = ({type, progress, index}) => {
  switch (type) {
    case 'street': {
      const carX = interpolate(progress, [0, 1], [-250, 1250], clamp);
      return (
        <AbsoluteFill style={{background: 'linear-gradient(180deg, #fef08a 0%, #fed7aa 40%, #94a3b8 40%, #475569 100%)'}}>
          <svg width="100%" height="100%" viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice">
            <circle cx="880" cy="280" r="90" fill="#f59e0b" opacity="0.9" />
            <circle cx="880" cy="280" r="130" fill="#fde047" opacity="0.3" />

            {/* مباني كرتونية بألوان دافئة */}
            <rect x="30" y="480" width="190" height="670" fill="#cbd5e1" stroke="#1e293b" strokeWidth="8" />
            <rect x="240" y="400" width="230" height="750" fill="#94a3b8" stroke="#1e293b" strokeWidth="8" />
            <rect x="490" y="520" width="190" height="630" fill="#f8fafc" stroke="#1e293b" strokeWidth="8" />
            <rect x="700" y="440" width="220" height="710" fill="#cbd5e1" stroke="#1e293b" strokeWidth="8" />
            <rect x="935" y="500" width="135" height="650" fill="#94a3b8" stroke="#1e293b" strokeWidth="8" />

            {[...Array(6)].map((_, i) => (
              <g key={i}>
                <rect x="265" y={450 + i * 90} width="45" height="55" rx="6" fill="#fef08a" stroke="#1e293b" strokeWidth="4" />
                <rect x="350" y={450 + i * 90} width="45" height="55" rx="6" fill="#fef08a" stroke="#1e293b" strokeWidth="4" />
                <rect x="730" y={480 + i * 85} width="45" height="55" rx="6" fill="#fef08a" stroke="#1e293b" strokeWidth="4" />
                <rect x="815" y={480 + i * 85} width="45" height="55" rx="6" fill="#fef08a" stroke="#1e293b" strokeWidth="4" />
              </g>
            ))}

            {/* الرصيف والشارع */}
            <rect x="0" y="1150" width="1080" height="120" fill="#e2e8f0" stroke="#1e293b" strokeWidth="8" />
            {[...Array(12)].map((_, i) => (
              <line key={i} x1={i * 95} y1="1150" x2={i * 95 - 40} y2="1270" stroke="#94a3b8" strokeWidth="6" />
            ))}
            <rect x="0" y="1270" width="1080" height="650" fill="#334155" />
            {[...Array(6)].map((_, i) => (
              <rect key={i} x={i * 200 + 40} y="1540" width="110" height="24" rx="8" fill="#fef08a" />
            ))}

            {/* سيارة كرتونية مارة */}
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
    case 'office': {
      return (
        <AbsoluteFill style={{background: 'linear-gradient(180deg, #fef3c7 0%, #fed7aa 60%, #fdba74 100%)'}}>
          <svg width="100%" height="100%" viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice">
            <rect x="160" y="280" width="400" height="460" rx="16" fill="#93c5fd" stroke="#1e293b" strokeWidth="8" />
            <line x1="360" y1="280" x2="360" y2="740" stroke="#1e293b" strokeWidth="7" />
            <line x1="160" y1="510" x2="560" y2="510" stroke="#1e293b" strokeWidth="7" />
            <circle cx="470" cy="390" r="42" fill="#fef08a" />

            <rect x="630" y="310" width="330" height="380" rx="14" fill="#d97706" stroke="#1e293b" strokeWidth="8" />
            <rect x="660" y="340" width="115" height="115" fill="#fef08a" stroke="#78350f" strokeWidth="4" />
            <rect x="805" y="365" width="115" height="125" fill="#bbf7d0" stroke="#166534" strokeWidth="4" />
            <rect x="685" y="495" width="130" height="135" fill="#fecdd3" stroke="#9f1239" strokeWidth="4" />

            <rect x="0" y="1100" width="1080" height="40" fill="#78350f" stroke="#1e293b" strokeWidth="7" />
            <rect x="0" y="1140" width="1080" height="780" fill="#b45309" />

            <rect x="110" y="1200" width="860" height="180" rx="20" fill="#d97706" stroke="#1e293b" strokeWidth="8" />
            <rect x="150" y="1380" width="95" height="400" fill="#92400e" stroke="#1e293b" strokeWidth="7" />
            <rect x="835" y="1380" width="95" height="400" fill="#92400e" stroke="#1e293b" strokeWidth="7" />

            <rect x="435" y="1130" width="190" height="115" rx="10" fill="#0284c7" stroke="#1e293b" strokeWidth="7" />
            <polygon points="400,1245 660,1245 690,1275 370,1275" fill="#cbd5e1" stroke="#1e293b" strokeWidth="6" />
          </svg>
        </AbsoluteFill>
      );
    }
    case 'jail': {
      return (
        <AbsoluteFill style={{background: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)'}}>
          <svg width="100%" height="100%" viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice">
            {[...Array(16)].map((_, r) => (
              <g key={r}>
                {[...Array(6)].map((_, c) => (
                  <rect
                    key={c}
                    x={c * 190 + (r % 2 === 0 ? 0 : -90)}
                    y={r * 120}
                    width="175"
                    height="105"
                    rx="10"
                    fill="#334155"
                    stroke="#0f172a"
                    strokeWidth="6"
                  />
                ))}
              </g>
            ))}
            <polygon points="540,100 120,1800 960,1800" fill="rgba(254, 240, 138, 0.16)" />
            {[...Array(7)].map((_, i) => (
              <rect
                key={i}
                x={80 + i * 150}
                y="0"
                width="28"
                height="1920"
                fill="#94a3b8"
                stroke="#020617"
                strokeWidth="7"
              />
            ))}
          </svg>
        </AbsoluteFill>
      );
    }
    case 'map': {
      const planeX = interpolate(progress, [0, 1], [150, 850], clamp);
      const planeY = interpolate(progress, [0, 1], [900, 480], clamp);
      return (
        <AbsoluteFill style={{background: 'linear-gradient(180deg, #dbeafe 0%, #bfdbfe 50%, #93c5fd 100%)'}}>
          <svg width="100%" height="100%" viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice">
            {[...Array(9)].map((_, i) => (
              <line key={`v-${i}`} x1={i * 130 + 20} y1="0" x2={i * 130 + 20} y2="1920" stroke="#60a5fa" strokeWidth="2" strokeDasharray="8 8" />
            ))}
            {[...Array(14)].map((_, i) => (
              <line key={`h-${i}`} x1="0" y1={i * 140} x2="1080" y2={i * 140} stroke="#60a5fa" strokeWidth="2" strokeDasharray="8 8" />
            ))}
            <path d="M80,300 Q200,260 320,380 T260,700 Q150,850 80,650 Z" fill="#86efac" stroke="#16a34a" strokeWidth="7" />
            <path d="M620,400 Q880,320 950,560 T780,950 Q600,820 620,400 Z" fill="#bbf7d0" stroke="#16a34a" strokeWidth="7" />
            <path d="M240,1150 Q480,800 820,520" fill="none" stroke="#ef4444" strokeWidth="8" strokeDasharray="20 16" />
            <circle cx="240" cy="1150" r="22" fill="#ef4444" stroke="#fff" strokeWidth="5" />
            <circle cx="820" cy="520" r="22" fill="#22c55e" stroke="#fff" strokeWidth="5" />
            <g transform={`translate(${planeX}, ${planeY}) rotate(-25)`}>
              <polygon points="0,-35 45,35 0,20 -45,35" fill="#f59e0b" stroke="#000" strokeWidth="6" />
            </g>
          </svg>
        </AbsoluteFill>
      );
    }
    case 'sky': {
      const cloudShift = interpolate(progress, [0, 1], [-80, 80], clamp);
      return (
        <AbsoluteFill style={{background: 'linear-gradient(180deg, #38bdf8 0%, #7dd3fc 60%, #bae6fd 100%)'}}>
          <svg width="100%" height="100%" viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice">
            <circle cx="240" cy="300" r="90" fill="#facc15" stroke="#ca8a04" strokeWidth="8" />
            <g transform={`translate(${150 + cloudShift}, 450)`}>
              <ellipse cx="100" cy="60" rx="90" ry="50" fill="#ffffff" stroke="#0284c7" strokeWidth="6" />
              <ellipse cx="170" cy="45" rx="70" ry="55" fill="#ffffff" stroke="#0284c7" strokeWidth="6" />
            </g>
            <circle cx="200" cy="1980" r="700" fill="#4ade80" stroke="#15803d" strokeWidth="8" />
            <circle cx="900" cy="1960" r="650" fill="#22c55e" stroke="#15803d" strokeWidth="8" />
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
   2. محرك الملصقات المنبثقة المرنة (Sticker Prop Engine)
========================================================= */
const StickerProp = ({prop, progress}) => {
  if (!prop) return null;

  const renderIcon = () => {
    switch (prop) {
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
      case 'police_car':
        return (
          <g>
            <rect x="10" y="45" width="190" height="75" rx="18" fill="#1e293b" stroke="#000" strokeWidth="7" />
            <polygon points="45,45 75,10 155,10 180,45" fill="#f8fafc" stroke="#000" strokeWidth="7" />
            <circle cx="55" cy="120" r="25" fill="#020617" stroke="#cbd5e1" strokeWidth="6" />
            <circle cx="155" cy="120" r="25" fill="#020617" stroke="#cbd5e1" strokeWidth="6" />
            <text x="105" y="90" fontSize="26" fontWeight="900" fill="#ef4444" textAnchor="middle">POLICE</text>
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
      case 'red_x':
        return (
          <g>
            <circle cx="90" cy="90" r="75" fill="#ef4444" stroke="#991b1b" strokeWidth="8" />
            <line x1="55" y1="55" x2="125" y2="125" stroke="#ffffff" strokeWidth="16" strokeLinecap="round" />
            <line x1="125" y1="55" x2="55" y2="125" stroke="#ffffff" strokeWidth="16" strokeLinecap="round" />
          </g>
        );
      case 'green_check':
        return (
          <g>
            <circle cx="90" cy="90" r="75" fill="#22c55e" stroke="#166534" strokeWidth="8" />
            <polyline points="45,95 75,125 135,55" fill="none" stroke="#ffffff" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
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
      case 'phone':
        return (
          <g>
            <rect x="45" y="20" width="95" height="160" rx="18" fill="#1e293b" stroke="#0f172a" strokeWidth="7" />
            <rect x="55" y="38" width="75" height="120" rx="8" fill="#38bdf8" />
            <circle cx="92" cy="168" r="6" fill="#94a3b8" />
            <circle cx="92" cy="75" r="16" fill="#ef4444" />
            <text x="92" y="81" fontSize="18" fontWeight="900" fill="#fff" textAnchor="middle">!</text>
          </g>
        );
      case 'airplane':
      default:
        return (
          <g>
            <ellipse cx="100" cy="90" rx="80" ry="32" fill="#f8fafc" stroke="#0284c7" strokeWidth="7" />
            <polygon points="80,60 130,20 110,60" fill="#0284c7" stroke="#0369a1" strokeWidth="4" />
            <polygon points="50,90 10,60 25,90" fill="#38bdf8" stroke="#0284c7" strokeWidth="4" />
          </g>
        );
    }
  };

  return (
    <div
      style={{
        position: 'absolute',
        top: '24%',
        right: '10%',
        width: 220,
        height: 220,
        transform: `scale(${progress}) rotate(${(1 - progress) * 20}deg)`,
        filter: 'drop-shadow(0 15px 25px rgba(0,0,0,0.35)) drop-shadow(0 0 0 8px #ffffff)',
        zIndex: 35,
        pointerEvents: 'none',
      }}
    >
      <svg width="220" height="220" viewBox="0 0 200 200" style={{overflow: 'visible'}}>
        {renderIcon()}
      </svg>
    </div>
  );
};

/* =========================================================
   3. محرك الستيكمان التعبيري 2D المتكامل (SVG Cartoon Stickman)
========================================================= */
const SvgStickman = ({expression = 'happy', pose = 'explain', frame}) => {
  const speechMouth = Math.sin(frame / 2.5) * 5;
  const breathing = Math.sin(frame / 8) * 4;
  const jitter = expression === 'scared' ? Math.sin(frame * 1.6) * 4 : 0;

  // رسم تعابير الوجه الكرتونية المتطورة
  const renderFace = () => {
    switch (expression) {
      case 'shocked':
        return (
          <g>
            {/* حواجب مرتفعة دهشة */}
            <line x1="155" y1="85" x2="185" y2="75" stroke="#000" strokeWidth="6" strokeLinecap="round" />
            <line x1="215" y1="75" x2="245" y2="85" stroke="#000" strokeWidth="6" strokeLinecap="round" />
            {/* عيون جاحظة */}
            <circle cx="175" cy="120" r="20" fill="#fff" stroke="#000" strokeWidth="5" />
            <circle cx="225" cy="120" r="20" fill="#fff" stroke="#000" strokeWidth="5" />
            <circle cx="175" cy="120" r="7" fill="#000" />
            <circle cx="225" cy="120" r="7" fill="#000" />
            {/* فم مفتوح بيضاوي مع لسان */}
            <ellipse cx="200" cy="175" rx="18" ry={25 + speechMouth} fill="#000" />
            <path d="M190,190 Q200,180 210,190" fill="#ef4444" />
            {/* خطوط صدمة كرتونية */}
            <line x1="130" y1="70" x2="110" y2="50" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" />
            <line x1="270" y1="70" x2="290" y2="50" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" />
          </g>
        );
      case 'angry':
        return (
          <g>
            {/* حواجب حادة مائلة للغضب */}
            <line x1="155" y1="100" x2="192" y2="122" stroke="#000" strokeWidth="8" strokeLinecap="round" />
            <line x1="208" y1="122" x2="245" y2="100" stroke="#000" strokeWidth="8" strokeLinecap="round" />
            <circle cx="175" cy="130" r="9" fill="#000" />
            <circle cx="225" cy="130" r="9" fill="#000" />
            {/* فم مزمجر مع أسنان */}
            <path d="M175,178 Q200,160 225,178" fill="none" stroke="#000" strokeWidth="6" strokeLinecap="round" />
            <line x1="185" y1="172" x2="185" y2="178" stroke="#000" strokeWidth="3" />
            <line x1="215" y1="172" x2="215" y2="178" stroke="#000" strokeWidth="3" />
            {/* علامة غضب كوميك (💢) */}
            <g transform="translate(245, 75)">
              <path d="M0,5 Q5,5 5,0 M5,15 Q5,10 10,10 M-5,10 Q0,10 0,15 M0,-5 Q0,0 -5,0" fill="none" stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />
            </g>
          </g>
        );
      case 'thinking':
        return (
          <g>
            {/* نظرة للأعلى بتفكير */}
            <circle cx="178" cy="118" r="10" fill="#000" />
            <circle cx="228" cy="118" r="10" fill="#000" />
            <circle cx="181" cy="115" r="3" fill="#fff" />
            <circle cx="231" cy="115" r="3" fill="#fff" />
            {/* فم ملتوي */}
            <path d="M185,170 Q205,175 220,160" fill="none" stroke="#000" strokeWidth="6" strokeLinecap="round" />
            {/* فقاعات فكرة كرتونية */}
            <circle cx="255" cy="85" r="7" fill="#cbd5e1" />
            <circle cx="275" cy="65" r="12" fill="#cbd5e1" />
            <circle cx="305" cy="45" r="18" fill="#fef08a" stroke="#ca8a04" strokeWidth="3" />
            <text x="305" y="52" fontSize="20" fontWeight="900" fill="#ca8a04" textAnchor="middle">?</text>
          </g>
        );
      case 'scared':
        return (
          <g>
            {/* عيون مرتجفة مع حواجب مقوسة للأعلى */}
            <path d="M160,105 Q175,90 190,105" fill="none" stroke="#000" strokeWidth="5" strokeLinecap="round" />
            <path d="M210,105 Q225,90 240,105" fill="none" stroke="#000" strokeWidth="5" strokeLinecap="round" />
            <circle cx="175" cy="128" r="7" fill="#000" />
            <circle cx="225" cy="128" r="7" fill="#000" />
            {/* فم متموج يرتجف */}
            <path d="M175,175 Q185,165 195,175 T215,175 T225,175" fill="none" stroke="#000" strokeWidth="5" strokeLinecap="round" />
            {/* قطرة عرق زرقاء كرتونية */}
            <path d="M245,110 C245,110 255,125 255,135 A8,8 0 0,1 239,135 C239,125 245,110 245,110 Z" fill="#38bdf8" />
          </g>
        );
      case 'confident':
        return (
          <g>
            {/* نظارات شمسية كرتونية واثقة */}
            <polygon points="155,110 195,110 185,140 155,135" fill="#0f172a" />
            <polygon points="205,110 245,110 245,135 215,140" fill="#0f172a" />
            <line x1="195" y1="115" x2="205" y2="115" stroke="#0f172a" strokeWidth="5" />
            {/* ابتسامة واثقة */}
            <path d="M178,165 Q205,185 228,160" fill="none" stroke="#000" strokeWidth="6" strokeLinecap="round" />
            {/* لمعة نجمية ✨ */}
            <path d="M250,110 L253,100 L256,110 L266,113 L256,116 L253,126 L250,116 L240,113 Z" fill="#facc15" />
          </g>
        );
      case 'happy':
      default:
        return (
          <g>
            {/* ابتسامة عريضة مع خدود وردية */}
            <circle cx="175" cy="125" r="10" fill="#000" />
            <circle cx="225" cy="125" r="10" fill="#000" />
            <circle cx="178" cy="122" r="3" fill="#fff" />
            <circle cx="228" cy="122" r="3" fill="#fff" />
            <ellipse cx="155" cy="145" rx="10" ry="6" fill="#fca5a5" opacity="0.6" />
            <ellipse cx="245" cy="145" rx="10" ry="6" fill="#fca5a5" opacity="0.6" />
            <path
              d={`M175,158 Q200,${188 + speechMouth} 225,158`}
              fill="#000"
              stroke="#000"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
        );
    }
  };

  // رسم الأطراف والوضعيات الجسدية (Squash and Stretch & Cartoon Poses)
  const renderLimbs = () => {
    switch (pose) {
      case 'point':
        return (
          <g>
            <path d="M185,250 L140,290 L165,320" fill="none" stroke="#000" strokeWidth="13" strokeLinecap="round" />
            {/* ذراع تشير مع إصبع كرتوني */}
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
            {/* أذرع تركض */}
            <path d={`M185,250 L${130 - legSwing},280 L${110 - legSwing},340`} fill="none" stroke="#000" strokeWidth="13" strokeLinecap="round" />
            <path d={`M215,250 L${270 + legSwing},270 L${310 + legSwing},250`} fill="none" stroke="#000" strokeWidth="13" strokeLinecap="round" />
            {/* أرجل تركض */}
            <path d={`M200,370 L${150 - legSwing},430 L${120 - legSwing * 1.3},500`} fill="none" stroke="#000" strokeWidth="14" strokeLinecap="round" />
            <path d={`M200,370 L${250 + legSwing},430 L${280 + legSwing * 1.3},500`} fill="none" stroke="#000" strokeWidth="14" strokeLinecap="round" />
            {/* سحابة غبار ركض كرتونية */}
            <circle cx="90" cy="500" r="16" fill="#cbd5e1" />
            <circle cx="70" cy="490" r="12" fill="#e2e8f0" />
            <line x1="70" y1="515" x2="30" y2="515" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" />
          </g>
        );
      }
      case 'desk':
        return (
          <g>
            {/* مكتب وحاسوب كرتوني */}
            <rect x="80" y="380" width="260" height="35" rx="8" fill="#b45309" stroke="#000" strokeWidth="8" />
            <line x1="110" y1="415" x2="110" y2="510" stroke="#000" strokeWidth="10" strokeLinecap="round" />
            <line x1="310" y1="415" x2="310" y2="510" stroke="#000" strokeWidth="10" strokeLinecap="round" />
            {/* كمبيوتر محمول */}
            <polygon points="170,380 230,380 245,340 185,340" fill="#64748b" stroke="#000" strokeWidth="5" />
            <rect x="170" y="380" width="65" height="8" fill="#0284c7" />
            {/* يدين على الكيبورد */}
            <path d="M185,250 L160,330 L190,375" fill="none" stroke="#000" strokeWidth="12" strokeLinecap="round" />
            <path d="M215,250 L240,330 L220,375" fill="none" stroke="#000" strokeWidth="12" strokeLinecap="round" />
            <line x1="200" y1="370" x2="170" y2="480" stroke="#000" strokeWidth="13" strokeLinecap="round" />
            <line x1="200" y1="370" x2="230" y2="480" stroke="#000" strokeWidth="13" strokeLinecap="round" />
          </g>
        );
      case 'holding':
        return (
          <g>
            <path d="M185,250 L140,290 L130,340" fill="none" stroke="#000" strokeWidth="13" strokeLinecap="round" />
            <path d="M215,250 L270,270 L300,240" fill="none" stroke="#000" strokeWidth="13" strokeLinecap="round" />
            <line x1="200" y1="370" x2="175" y2="500" stroke="#000" strokeWidth="14" strokeLinecap="round" />
            <line x1="200" y1="370" x2="225" y2="500" stroke="#000" strokeWidth="14" strokeLinecap="round" />
          </g>
        );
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
      {/* ظل كرتوني أسفل الشخصية */}
      <ellipse cx="200" cy="515" rx="80" ry="16" fill="rgba(0,0,0,0.18)" />
      {/* الجذع */}
      <line x1="200" y1="200" x2="200" y2="370" stroke="#000" strokeWidth="15" strokeLinecap="round" />
      {renderLimbs()}
      {/* الرأس */}
      <circle cx="200" cy="140" r="65" fill="#ffffff" stroke="#000000" strokeWidth="10" />
      {renderFace()}
    </svg>
  );
};

/* =========================================================
   4. شريط التقدم العلوي المتناسق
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
   5. شارة التأثير المركزي النظيفة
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
   6. شخصية الراوي (أبو ثوب): تظهر فقط 2-3 ثوانٍ ثم تختفي
========================================================= */
const ChannelCharacter = ({pose, tall}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const visibleFrames = Math.round(fps * 2.5); // يظهر لمدة 2.5 ثانية فقط

  if (f > visibleFrames) return null;

  // حركة الدخول بالـ Spring
  const enter = spring({frame: f, fps, config: {damping: 12, mass: 0.6}});
  // حركة الاختفاء والنزول بنهاية المدة ليكمل المشهد الأساسي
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
   7. عنوان اللقطة الكرتوني بدون تشكيل زائد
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
      <span style={{fontSize: tall ? 24 : 20}}>💥</span>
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
   8. الكابشن العربي المضيء كلمة بكلمة بنقاء تيبوغرافي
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
   9. المكون الأساسي للفيديو (Video Main Component)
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
    <AbsoluteFill style={{background: '#fefce8', fontFamily: 'Cairo, sans-serif', overflow: 'hidden'}}>
      <TopProgressBar totalFrames={durationInFrames} />
      <Audio src={staticFile('music.mp3')} volume={0.08} loop />

      {scenes.map((sc, index) => {
        const offset = from;
        from += sc.frames;

        // يظهر الراوي فقط عند التوجيه المباشر في السكربت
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

  // تنويع زوايا الكاميرا وحركاتها Spring لمنع التكرار البصري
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
      <SvgBackground type={sc.background_type || 'comic'} progress={progress} index={index} />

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
