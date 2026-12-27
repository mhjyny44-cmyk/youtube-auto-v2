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

/* =========================================================
   1. محرك خلفيات الكوميك والكرتون 2D (SVG Comic Backgrounds)
========================================================= */
const SvgBackground = ({type, progress, index}) => {
  switch (type) {
    case 'street': {
      const carX = interpolate(progress, [0, 1], [-200, 1200], clamp);
      return (
        <AbsoluteFill style={{background: 'linear-gradient(180deg, #fef08a 0%, #fed7aa 45%, #94a3b8 45%, #475569 100%)'}}>
          <svg width="100%" height="100%" viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice">
            {/* شمس كرتونية دافئة */}
            <circle cx="880" cy="280" r="90" fill="#f59e0b" opacity="0.9" />
            <circle cx="880" cy="280" r="130" fill="#fde047" opacity="0.3" />

            {/* مباني كرتونية في الخلفية */}
            <rect x="40" y="500" width="180" height="650" fill="#cbd5e1" stroke="#1e293b" strokeWidth="6" />
            <rect x="240" y="420" width="220" height="730" fill="#94a3b8" stroke="#1e293b" strokeWidth="6" />
            <rect x="480" y="540" width="190" height="610" fill="#e2e8f0" stroke="#1e293b" strokeWidth="6" />
            <rect x="690" y="460" width="210" height="690" fill="#cbd5e1" stroke="#1e293b" strokeWidth="6" />
            <rect x="920" y="520" width="140" height="630" fill="#94a3b8" stroke="#1e293b" strokeWidth="6" />

            {/* نوافذ المباني */}
            {[...Array(6)].map((_, i) => (
              <g key={i}>
                <rect x="270" y={470 + i * 90} width="45" height="55" rx="6" fill="#fef08a" stroke="#1e293b" strokeWidth="4" />
                <rect x="350" y={470 + i * 90} width="45" height="55" rx="6" fill="#fef08a" stroke="#1e293b" strokeWidth="4" />
                <rect x="720" y={500 + i * 85} width="45" height="55" rx="6" fill="#fef08a" stroke="#1e293b" strokeWidth="4" />
                <rect x="800" y={500 + i * 85} width="45" height="55" rx="6" fill="#fef08a" stroke="#1e293b" strokeWidth="4" />
              </g>
            ))}

            {/* رصيف الشارع */}
            <rect x="0" y="1150" width="1080" height="120" fill="#e2e8f0" stroke="#1e293b" strokeWidth="6" />
            {[...Array(12)].map((_, i) => (
              <line key={i} x1={i * 95} y1="1150" x2={i * 95 - 40} y2="1270" stroke="#94a3b8" strokeWidth="5" />
            ))}

            {/* أرضية الشارع والأسفلت */}
            <rect x="0" y="1270" width="1080" height="650" fill="#334155" />
            {[...Array(6)].map((_, i) => (
              <rect key={i} x={i * 200 + 40} y="1540" width="110" height="24" rx="8" fill="#fef08a" />
            ))}

            {/* سيارة كرتونية تمر بالشارع */}
            <g transform={`translate(${carX}, 1450)`}>
              <rect x="0" y="30" width="160" height="60" rx="14" fill="#ef4444" stroke="#000" strokeWidth="5" />
              <polygon points="30,30 55,0 125,0 145,30" fill="#fca5a5" stroke="#000" strokeWidth="5" />
              <circle cx="40" cy="90" r="22" fill="#0f172a" stroke="#fff" strokeWidth="5" />
              <circle cx="120" cy="90" r="22" fill="#0f172a" stroke="#fff" strokeWidth="5" />
            </g>
          </svg>
        </AbsoluteFill>
      );
    }
    case 'office': {
      return (
        <AbsoluteFill style={{background: 'linear-gradient(180deg, #fef3c7 0%, #fed7aa 60%, #fdba74 100%)'}}>
          <svg width="100%" height="100%" viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice">
            {/* نافذة مطلة على سماء وأشجار */}
            <rect x="180" y="300" width="380" height="440" rx="16" fill="#93c5fd" stroke="#1e293b" strokeWidth="8" />
            <line x1="370" y1="300" x2="370" y2="740" stroke="#1e293b" strokeWidth="7" />
            <line x1="180" y1="520" x2="560" y2="520" stroke="#1e293b" strokeWidth="7" />
            <circle cx="470" cy="420" r="40" fill="#fef08a" />

            {/* لوحة إعلانات وملاحظات جدارية */}
            <rect x="640" y="330" width="320" height="360" rx="12" fill="#d97706" stroke="#1e293b" strokeWidth="8" />
            <rect x="670" y="360" width="110" height="110" fill="#fef08a" stroke="#78350f" strokeWidth="3" />
            <rect x="810" y="380" width="110" height="120" fill="#bbf7d0" stroke="#166534" strokeWidth="3" />
            <rect x="690" y="510" width="130" height="130" fill="#fecdd3" stroke="#9f1239" strokeWidth="3" />

            {/* جدار وفاصل مكتبي */}
            <rect x="0" y="1100" width="1080" height="40" fill="#78350f" stroke="#1e293b" strokeWidth="6" />
            <rect x="0" y="1140" width="1080" height="780" fill="#b45309" />

            {/* مكتب خشبي كرتوني ضخم */}
            <rect x="120" y="1200" width="840" height="180" rx="20" fill="#d97706" stroke="#1e293b" strokeWidth="8" />
            <rect x="160" y="1380" width="90" height="400" fill="#92400e" stroke="#1e293b" strokeWidth="7" />
            <rect x="830" y="1380" width="90" height="400" fill="#92400e" stroke="#1e293b" strokeWidth="7" />

            {/* حاسوب محمول وملفات */}
            <rect x="440" y="1130" width="180" height="110" rx="10" fill="#0284c7" stroke="#1e293b" strokeWidth="6" />
            <polygon points="410,1240 650,1240 680,1270 380,1270" fill="#cbd5e1" stroke="#1e293b" strokeWidth="6" />
            <rect x="220" y="1160" width="130" height="60" rx="6" fill="#f8fafc" stroke="#1e293b" strokeWidth="5" />
            <rect x="230" y="1145" width="120" height="60" rx="6" fill="#22c55e" stroke="#1e293b" strokeWidth="5" />
          </svg>
        </AbsoluteFill>
      );
    }
    case 'jail': {
      return (
        <AbsoluteFill style={{background: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)'}}>
          <svg width="100%" height="100%" viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice">
            {/* جدار من الطوب الكرتوني */}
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
            {/* كشاف ضوء مخروطي درامي */}
            <polygon points="540,100 120,1800 960,1800" fill="rgba(254, 240, 138, 0.15)" />

            {/* قضبان سجن سميكة في المقدمة */}
            {[...Array(7)].map((_, i) => (
              <rect
                key={i}
                x={80 + i * 150}
                y="0"
                width="28"
                height="1920"
                fill="#94a3b8"
                stroke="#020617"
                strokeWidth="6"
              />
            ))}
            <rect x="0" y="450" width="1080" height="35" fill="#64748b" stroke="#020617" strokeWidth="6" />
            <rect x="0" y="1450" width="1080" height="35" fill="#64748b" stroke="#020617" strokeWidth="6" />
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
            {/* خطوط الطول والعرض لورقة الملاحة */}
            {[...Array(9)].map((_, i) => (
              <line key={`v-${i}`} x1={i * 130 + 20} y1="0" x2={i * 130 + 20} y2="1920" stroke="#60a5fa" strokeWidth="2" strokeDasharray="8 8" />
            ))}
            {[...Array(14)].map((_, i) => (
              <line key={`h-${i}`} x1="0" y1={i * 140} x2="1080" y2={i * 140} stroke="#60a5fa" strokeWidth="2" strokeDasharray="8 8" />
            ))}

            {/* قارات كرتونية */}
            <path d="M80,300 Q200,260 320,380 T260,700 Q150,850 80,650 Z" fill="#86efac" stroke="#16a34a" strokeWidth="7" />
            <path d="M620,400 Q880,320 950,560 T780,950 Q600,820 620,400 Z" fill="#bbf7d0" stroke="#16a34a" strokeWidth="7" />
            <path d="M220,1100 Q480,1050 520,1350 T320,1650 Q160,1500 220,1100 Z" fill="#86efac" stroke="#16a34a" strokeWidth="7" />

            {/* مسار الرحلة المتعرج باللون الأحمر */}
            <path d="M240,1150 Q480,800 820,520" fill="none" stroke="#ef4444" strokeWidth="8" strokeDasharray="20 16" />
            <circle cx="240" cy="1150" r="20" fill="#ef4444" stroke="#fff" strokeWidth="5" />
            <circle cx="820" cy="520" r="20" fill="#22c55e" stroke="#fff" strokeWidth="5" />

            {/* طائرة تتبع المسار */}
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
            {/* شمس مشعة مبتسمة */}
            <circle cx="240" cy="300" r="90" fill="#facc15" stroke="#ca8a04" strokeWidth="8" />
            {[...Array(12)].map((_, i) => {
              const angle = (i * 30 * Math.PI) / 180;
              const x1 = 240 + Math.cos(angle) * 110;
              const y1 = 300 + Math.sin(angle) * 110;
              const x2 = 240 + Math.cos(angle) * 145;
              const y2 = 300 + Math.sin(angle) * 145;
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#facc15" strokeWidth="8" strokeLinecap="round" />;
            })}

            {/* غيوم كرتونية بيضاء طافية */}
            <g transform={`translate(${150 + cloudShift}, 450)`}>
              <ellipse cx="100" cy="60" rx="90" ry="50" fill="#ffffff" stroke="#0284c7" strokeWidth="6" />
              <ellipse cx="170" cy="45" rx="70" ry="55" fill="#ffffff" stroke="#0284c7" strokeWidth="6" />
              <ellipse cx="230" cy="65" rx="75" ry="45" fill="#ffffff" stroke="#0284c7" strokeWidth="6" />
            </g>
            <g transform={`translate(${600 - cloudShift}, 680)`}>
              <ellipse cx="100" cy="60" rx="110" ry="60" fill="#ffffff" stroke="#0284c7" strokeWidth="6" />
              <ellipse cx="190" cy="45" rx="80" ry="65" fill="#ffffff" stroke="#0284c7" strokeWidth="6" />
              <ellipse cx="270" cy="65" rx="85" ry="50" fill="#ffffff" stroke="#0284c7" strokeWidth="6" />
            </g>

            {/* تلال خضراء في الأسفل */}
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
            {/* شبكة نقاط كوميك هالفتون Halftone Comic Dots */}
            <pattern id="halftone" width="40" height="40" patternUnits="userSpaceOnUse">
              <circle cx="20" cy="20" r="4.5" fill="rgba(234, 179, 8, 0.28)" />
            </pattern>
            <rect width="100%" height="100%" fill="url(#halftone)" />

            {/* أشعة طاقة كرتونية هزلية تنبثق من المنتصف Sunburst */}
            <g opacity="0.15" transform="translate(540, 960)">
              {[...Array(24)].map((_, i) => (
                <polygon
                  key={i}
                  points="0,0 2000,-140 2000,140"
                  fill="#f59e0b"
                  transform={`rotate(${i * 15})`}
                />
              ))}
            </g>
            {/* إطار مجلة الكوميك الأبيض مع حدود الحبر */}
            <rect x="30" y="30" width="1020" height="1860" rx="24" fill="none" stroke="#1c1917" strokeWidth="10" />
            <rect x="45" y="45" width="990" height="1830" rx="16" fill="none" stroke="#ca8a04" strokeWidth="3" />
          </svg>
        </AbsoluteFill>
      );
    }
  }
};

/* =========================================================
   2. محرك ملصقات العناصر المنبثقة المرنة (Sticker Prop Engine)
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
            <rect x="100" y="2" width="30" height="15" rx="5" fill="#ef4444" stroke="#000" strokeWidth="4" />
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
            <rect x="75" y="5" width="30" height="12" rx="4" fill="#64748b" stroke="#0f172a" strokeWidth="4" />
          </g>
        );
      case 'phone':
        return (
          <g>
            <rect x="45" y="15" width="95" height="160" rx="18" fill="#0f172a" stroke="#334155" strokeWidth="7" />
            <rect x="55" y="32" width="75" height="120" rx="10" fill="#38bdf8" />
            <circle cx="92" cy="162" r="6" fill="#94a3b8" />
            {/* رسالة تنبيه منبثقة */}
            <rect x="62" y="55" width="60" height="35" rx="6" fill="#fef08a" stroke="#000" strokeWidth="2" />
            <line x1="68" y1="68" x2="100" y2="68" stroke="#000" strokeWidth="3" />
          </g>
        );
      case 'airplane':
      default:
        return (
          <g>
            <ellipse cx="100" cy="90" rx="80" ry="32" fill="#f8fafc" stroke="#0284c7" strokeWidth="7" />
            <polygon points="80,60 130,20 110,60" fill="#0284c7" stroke="#0369a1" strokeWidth="4" />
            <polygon points="50,90 10,60 25,90" fill="#38bdf8" stroke="#0284c7" strokeWidth="4" />
            <circle cx="140" cy="90" r="7" fill="#38bdf8" />
            <circle cx="115" cy="90" r="7" fill="#38bdf8" />
            <circle cx="90" cy="90" r="7" fill="#38bdf8" />
          </g>
        );
    }
  };

  return (
    <div
      style={{
        position: 'absolute',
        top: '28%',
        right: '12%',
        width: 220,
        height: 220,
        transform: `scale(${progress}) rotate(${(1 - progress) * 20}deg)`,
        filter: 'drop-shadow(0 15px 25px rgba(0,0,0,0.35)) drop-shadow(0 0 0 10px #ffffff)',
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
   3. محرك الستيكمان التفاعلي 2D (SVG Stickman Character)
========================================================= */
const SvgStickman = ({expression = 'happy', pose = 'explain', frame}) => {
  const speechMouth = Math.sin(frame / 2.5) * 6;
  const breathing = Math.sin(frame / 8) * 4;

  // العين والحواجب والفم حسب التعبير expression
  const renderFace = () => {
    switch (expression) {
      case 'shocked':
        return (
          <g>
            {/* حواجب مرتفعة */}
            <line x1="160" y1="100" x2="185" y2="90" stroke="#000" strokeWidth="6" strokeLinecap="round" />
            <line x1="215" y1="90" x2="240" y2="100" stroke="#000" strokeWidth="6" strokeLinecap="round" />
            {/* عيون كبيرة مستديرة */}
            <circle cx="175" cy="125" r="14" fill="#000" />
            <circle cx="225" cy="125" r="14" fill="#000" />
            <circle cx="172" cy="122" r="4" fill="#fff" />
            <circle cx="222" cy="122" r="4" fill="#fff" />
            {/* فم مفتوح دائري مصدوم */}
            <ellipse cx="200" cy="170" rx="16" ry={22 + speechMouth} fill="#000" />
          </g>
        );
      case 'angry':
        return (
          <g>
            {/* حواجب مائلة حادة */}
            <line x1="160" y1="105" x2="190" y2="120" stroke="#000" strokeWidth="7" strokeLinecap="round" />
            <line x1="210" y1="120" x2="240" y2="105" stroke="#000" strokeWidth="7" strokeLinecap="round" />
            {/* عيون غاضبة */}
            <circle cx="175" cy="130" r="10" fill="#000" />
            <circle cx="225" cy="130" r="10" fill="#000" />
            {/* فم غاضب مزمجر */}
            <path d="M175,175 Q200,155 225,175" fill="none" stroke="#000" strokeWidth="6" strokeLinecap="round" />
          </g>
        );
      case 'thinking':
        return (
          <g>
            {/* حاجب مرتفع والآخر منخفض */}
            <line x1="160" y1="115" x2="185" y2="115" stroke="#000" strokeWidth="6" strokeLinecap="round" />
            <line x1="215" y1="100" x2="240" y2="110" stroke="#000" strokeWidth="6" strokeLinecap="round" />
            {/* عيون تنظر لأعلى اليمين */}
            <circle cx="180" cy="122" r="9" fill="#000" />
            <circle cx="230" cy="122" r="9" fill="#000" />
            {/* فم متفكر معوج */}
            <path d="M185,170 Q205,175 220,162" fill="none" stroke="#000" strokeWidth="6" strokeLinecap="round" />
          </g>
        );
      case 'scared':
        return (
          <g>
            {/* حواجب هلع متعرجة */}
            <path d="M160,110 Q175,95 190,115" fill="none" stroke="#000" strokeWidth="6" strokeLinecap="round" />
            <path d="M210,115 Q225,95 240,110" fill="none" stroke="#000" strokeWidth="6" strokeLinecap="round" />
            {/* عيون مرتجفة صغيرة */}
            <circle cx="175" cy="130" r="8" fill="#000" />
            <circle cx="225" cy="130" r="8" fill="#000" />
            {/* فم يرتجف خوفاً */}
            <path d="M175,175 Q185,165 195,175 T215,175" fill="none" stroke="#000" strokeWidth="6" strokeLinecap="round" />
            {/* قطرات عرق التوتر */}
            <ellipse cx="245" cy="110" rx="6" ry="10" fill="#38bdf8" />
          </g>
        );
      case 'confident':
        return (
          <g>
            {/* حواجب واثقة مرتاحة */}
            <line x1="160" y1="110" x2="185" y2="105" stroke="#000" strokeWidth="6" strokeLinecap="round" />
            <line x1="215" y1="105" x2="240" y2="110" stroke="#000" strokeWidth="6" strokeLinecap="round" />
            {/* عيون مبتسمة مقوسة */}
            <path d="M165,130 Q175,120 185,130" fill="none" stroke="#000" strokeWidth="6" strokeLinecap="round" />
            <path d="M215,130 Q225,120 235,130" fill="none" stroke="#000" strokeWidth="6" strokeLinecap="round" />
            {/* ابتسامة نصر عريضة */}
            <path d="M175,160 Q200,190 225,160" fill="none" stroke="#000" strokeWidth="6" strokeLinecap="round" />
          </g>
        );
      case 'happy':
      default:
        return (
          <g>
            {/* حواجب مرحة */}
            <line x1="160" y1="105" x2="185" y2="100" stroke="#000" strokeWidth="6" strokeLinecap="round" />
            <line x1="215" y1="100" x2="240" y2="105" stroke="#000" strokeWidth="6" strokeLinecap="round" />
            {/* عيون سعيدة لامعة */}
            <circle cx="175" cy="125" r="10" fill="#000" />
            <circle cx="225" cy="125" r="10" fill="#000" />
            <circle cx="172" cy="122" r="3.5" fill="#fff" />
            <circle cx="222" cy="122" r="3.5" fill="#fff" />
            {/* فم يبتسم ويتكلم مع الصوت */}
            <path
              d={`M175,160 Q200,${185 + speechMouth} 225,160`}
              fill="#000"
              stroke="#000"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
        );
    }
  };

  // الجسد والأطراف حسب الوضعية pose
  const renderBodyAndLimbs = () => {
    switch (pose) {
      case 'point':
        return (
          <g>
            {/* يد يسرى على الخاصرة */}
            <path d="M185,250 L140,290 L165,320" fill="none" stroke="#000" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
            {/* يد يمنى تشير بقوة للأعلى واليمين */}
            <path d="M215,250 L275,230 L350,190" fill="none" stroke="#000" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="355" cy="187" r="10" fill="#000" />
            {/* أرجل ثابتة واثقة */}
            <line x1="200" y1="370" x2="160" y2="500" stroke="#000" strokeWidth="13" strokeLinecap="round" />
            <line x1="200" y1="370" x2="240" y2="500" stroke="#000" strokeWidth="13" strokeLinecap="round" />
          </g>
        );
      case 'run': {
        const legSwing = Math.sin(frame / 2) * 35;
        return (
          <g>
            {/* أذرع تركض متناوبة */}
            <path d={`M185,250 L${130 - legSwing},280 L${110 - legSwing},340`} fill="none" stroke="#000" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
            <path d={`M215,250 L${270 + legSwing},270 L${310 + legSwing},250`} fill="none" stroke="#000" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
            {/* أرجل تركض بسرعة */}
            <path d={`M200,370 L${150 - legSwing},430 L${120 - legSwing * 1.3},500`} fill="none" stroke="#000" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
            <path d={`M200,370 L${250 + legSwing},430 L${280 + legSwing * 1.3},500`} fill="none" stroke="#000" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      }
      case 'desk':
        return (
          <g>
            {/* يدين على لوحة المفاتيح */}
            <path d="M185,250 L150,300 L210,320" fill="none" stroke="#000" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M215,250 L250,300 L230,320" fill="none" stroke="#000" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
            {/* أرجل جالسة */}
            <path d="M200,370 L170,430 L160,500" fill="none" stroke="#000" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M200,370 L220,430 L230,500" fill="none" stroke="#000" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      case 'holding':
        return (
          <g>
            {/* يد يسرى ممسكة بغرض أمام الصدر */}
            <path d="M185,250 L140,280 L180,290" fill="none" stroke="#000" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
            {/* هاتف أو غرض في اليد */}
            <rect x="175" y="265" width="28" height="45" rx="6" fill="#0284c7" stroke="#000" strokeWidth="4" />
            {/* يد يمنى تشرح */}
            <path d="M215,250 L270,270 L290,240" fill="none" stroke="#000" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
            {/* أرجل مستقيمة */}
            <line x1="200" y1="370" x2="170" y2="500" stroke="#000" strokeWidth="13" strokeLinecap="round" />
            <line x1="200" y1="370" x2="230" y2="500" stroke="#000" strokeWidth="13" strokeLinecap="round" />
          </g>
        );
      case 'hands_up':
        return (
          <g>
            {/* كِلتا اليدين مرفوعتان دهشة واستسلاماً */}
            <path d="M185,250 L130,200 L110,130" fill="none" stroke="#000" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M215,250 L270,200 L290,130" fill="none" stroke="#000" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
            {/* أرجل متباعدة من الصدمة */}
            <line x1="200" y1="370" x2="150" y2="500" stroke="#000" strokeWidth="13" strokeLinecap="round" />
            <line x1="200" y1="370" x2="250" y2="500" stroke="#000" strokeWidth="13" strokeLinecap="round" />
          </g>
        );
      case 'explain':
      default: {
        const handMove = Math.sin(frame / 4) * 15;
        return (
          <g>
            {/* يد يمنى تشرح وتتحرك بتناغم */}
            <path d={`M215,250 L275,${270 + handMove} L325,${240 + handMove}`} fill="none" stroke="#000" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
            {/* يد يسرى متفاعلة */}
            <path d="M185,250 L140,290 L120,330" fill="none" stroke="#000" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
            {/* أرجل طبيعية */}
            <line x1="200" y1="370" x2="175" y2="500" stroke="#000" strokeWidth="13" strokeLinecap="round" />
            <line x1="200" y1="370" x2="225" y2="500" stroke="#000" strokeWidth="13" strokeLinecap="round" />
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
        transform: `translateY(${breathing}px)`,
      }}
    >
      {/* الجذع الفقري */}
      <line x1="200" y1="200" x2="200" y2="370" stroke="#000" strokeWidth="14" strokeLinecap="round" />

      {/* الأطراف والوضعية */}
      {renderBodyAndLimbs()}

      {/* الرأس الأبيض الدائري بحدود حبر سميكة Clean Black Ink */}
      <circle cx="200" cy="140" r="65" fill="#ffffff" stroke="#000000" strokeWidth="10" />

      {/* تعابير الوجه */}
      {renderFace()}
    </svg>
  );
};

/* =========================================================
   4. شريط التقدم العلوي (Top Story Progress Bar)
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
   5. شارة التأثير المركزي (Central Impact Badge)
========================================================= */
const CenterImpactBadge = ({word, tall}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (!word) return null;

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
        {word}
      </span>
    </div>
  );
};

/* =========================================================
   6. شخصية الشاص الرسمية للقناة (25% من اللقطات)
========================================================= */
const ChannelCharacter = ({pose, tall}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame: f, fps, config: {damping: 12, mass: 0.6}});
  const floatY = Math.sin(f / 12) * 6;
  const width = tall ? 330 : 250;

  return (
    <div
      style={{
        position: 'absolute',
        left: tall ? 15 : 40,
        bottom: tall ? 360 : 35,
        width,
        transform: `translateY(${(1 - enter) * 120 + floatY}px) scale(${enter})`,
        transformOrigin: 'bottom left',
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
   7. عنوان اللقطة الكرتوني (Scene Comic Header)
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
        {title}
      </span>
    </div>
  );
};

/* =========================================================
   8. الكابشن العربي المضيء كلمة بكلمة (Word-Lit Caption)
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
              {w.w}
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
      .then(() => continueRender(handle));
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

        const showCharacter = sc.show_character !== undefined ? sc.show_character : index % 4 === 0;
        const chassPose = posesList[index % posesList.length];

        return (
          <Sequence key={sc.id} from={offset} durationInFrames={sc.frames}>
            {/* محرك المشهد الحركي */}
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

  // حركة الكاميرا الديناميكية P4 (Zoom & Subtle Pan)
  const camScale = interpolate(f, [0, totalFrames], [1.0, 1.08], clamp);
  const camPanX = interpolate(f, [0, totalFrames], [index % 2 === 0 ? -15 : 15, index % 2 === 0 ? 15 : -15], clamp);

  // زنبرك ظهور الملصق المنبثق Prop Icon
  const propSpring = spring({frame: f, fps, config: {damping: 10, mass: 0.5, stiffness: 200}});

  return (
    <AbsoluteFill style={{transform: `scale(${camScale}) translate(${camPanX}px, 0px)`}}>
      {/* 1. الخلفية الكرتونية التفاعلية المضيئة */}
      <SvgBackground type={sc.background_type || 'comic'} progress={progress} index={index} />

      {/* 2. شخصية الستيكمان 2D التفاعلية */}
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

      {/* 3. الملصق والعنصر المنبثق المرن (Sticker Prop) */}
      {sc.prop_icon && <StickerProp prop={sc.prop_icon} progress={propSpring} />}

      {/* 4. عنوان اللقطة وشارة التأثير المركزي */}
      <SceneHeader title={sc.header} tall={tall} />
      <CenterImpactBadge word={sc.center_word} tall={tall} />

      {/* 5. ظهور شخصية الشاص بنسبة 25% */}
      {showCharacter && <ChannelCharacter pose={chassPose} tall={tall} />}

      {/* 6. الكابشن العربي المضيء كلمة بكلمة Word-Lit */}
      <WordLitCaption words={sc.words || []} tall={tall} />

      {/* 7. المؤثرات الصوتية الحقيقية والصوت البشري */}
      {sc.sfx && <Audio src={staticFile(sc.sfx)} volume={0.8} />}
      {sc.audio && <Audio src={staticFile(sc.audio)} volume={1.0} />}
    </AbsoluteFill>
  );
};
