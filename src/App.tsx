/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion, useAnimation, AnimatePresence } from 'motion/react';
import { Trophy, RotateCcw, History, Gift, Sparkles, X, ChevronDown } from 'lucide-react';

interface Prize {
  id: number;
  name: string;
  color: string;
  textColor: string;
}

const PRIZES: Prize[] = [
  { id: 1, name: 'Buah-buahan', color: '#FF3D00', textColor: '#FFFFFF' },
  { id: 2, name: 'Minuman Kantin', color: '#00E5FF', textColor: '#000000' },
  { id: 3, name: 'Snack', color: '#FFD600', textColor: '#000000' },
  { id: 4, name: 'Makan Resto', color: '#76FF03', textColor: '#000000' },
  { id: 5, name: 'Mixue', color: '#D500F9', textColor: '#FFFFFF' },
  { id: 6, name: 'Bakso', color: '#2979FF', textColor: '#FFFFFF' },
  { id: 7, name: 'Roti Bakar', color: '#FF1744', textColor: '#FFFFFF' },
];

const ALLOWED_CODES = ['B01', 'G12', 'G25', 'G58'];

export default function App() {
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState<Prize | null>(null);
  const [history, setHistory] = useState<Prize[]>([]);
  const [rotation, setRotation] = useState(0);
  const [inputCode, setInputCode] = useState('');
  const [activeCode, setActiveCode] = useState<string | null>(null);
  const [usedCodes, setUsedCodes] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const controls = useAnimation();

  // Shuffle prizes for the legend to make it "random" as requested
  const [shuffledPrizes] = useState(() => [...PRIZES].sort(() => Math.random() - 0.5));

  const validateCode = () => {
    const code = inputCode.trim().toUpperCase();
    if (!ALLOWED_CODES.includes(code)) {
      setError('KODE TIDAK VALID');
      return;
    }
    if (usedCodes.includes(code)) {
      setError('KODE SUDAH DIGUNAKAN');
      return;
    }
    setActiveCode(code);
    setError(null);
  };

  const spinWheel = async () => {
    if (isSpinning || !activeCode) return;

    setIsSpinning(true);
    setWinner(null);

    // Random rotation: at least 8 full spins + random offset
    const extraSpins = 8 + Math.floor(Math.random() * 4);
    const randomDegree = Math.floor(Math.random() * 360);
    const totalRotation = rotation + (extraSpins * 360) + randomDegree;
    
    setRotation(totalRotation);

    await controls.start({
      rotate: totalRotation,
      transition: { 
        duration: 6, 
        ease: [0.2, 0, 0, 1] // Custom cubic-bezier for a "heavy" wheel feel
      }
    });

    const segmentAngle = 360 / PRIZES.length;
    const actualDegree = totalRotation % 360;
    const winningIndex = Math.floor(((360 - (actualDegree % 360)) % 360) / segmentAngle);
    const prize = PRIZES[winningIndex];

    setWinner(prize);
    setHistory(prev => [prize, ...prev].slice(0, 8));
    setUsedCodes(prev => [...prev, activeCode]);
    setActiveCode(null);
    setInputCode('');
    setIsSpinning(false);
  };

  const resetWheel = () => {
    setWinner(null);
    setRotation(0);
    controls.set({ rotate: 0 });
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-white/20 overflow-hidden flex flex-col items-center justify-center p-6">
      {/* Immersive Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[50%] h-[50%] bg-blue-600/10 blur-[160px] rounded-full animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-[50%] h-[50%] bg-purple-600/10 blur-[160px] rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03] mix-blend-overlay" />
      </div>

      <div className="relative z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-12 items-start py-4 md:py-12">
        
        {/* Left Panel: Branding, History & Legend */}
        <div className="lg:col-span-4 space-y-6 md:space-y-8 order-2 lg:order-1 px-2 md:px-0">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-3 md:space-y-4 text-center lg:text-left"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase tracking-[0.2em] font-bold text-blue-400">
              <Sparkles className="w-3 h-3" /> Exclusive Event
            </div>
            <h1 className="text-4xl min-[400px]:text-5xl md:text-6xl font-black tracking-tighter leading-none uppercase italic">
              Lucky<br /><span className="text-blue-500">Spin</span>
            </h1>
            <p className="text-white/40 text-xs md:text-sm max-w-xs font-medium mx-auto lg:mx-0">
              Edisi Spesial Doorprize. Masukkan kode unik Anda untuk mendapatkan kesempatan putar roda.
            </p>
          </motion.div>

          {/* Code Entry Panel */}
          <div className="bg-white/[0.02] backdrop-blur-3xl border border-white/10 p-6 md:p-8 rounded-[2rem] shadow-2xl space-y-4">
            <div className="flex items-center gap-3 mb-2">
              <Gift className="text-blue-400 w-5 h-5" />
              <h2 className="text-sm font-bold uppercase tracking-widest">Klaim Tiket</h2>
            </div>
            
            {!activeCode ? (
              <div className="space-y-4">
                <div className="relative">
                  <input 
                    type="text" 
                    value={inputCode}
                    onChange={(e) => {
                      setInputCode(e.target.value);
                      setError(null);
                    }}
                    placeholder="MASUKKAN KODE (B01, G12...)"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm font-bold tracking-widest uppercase focus:outline-none focus:border-blue-500/50 transition-colors placeholder:text-white/10"
                  />
                  {error && (
                    <motion.p 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-[10px] font-bold text-red-500 mt-2 tracking-widest"
                    >
                      {error}
                    </motion.p>
                  )}
                </div>
                <button 
                  onClick={validateCode}
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black text-xs tracking-[0.2em] uppercase py-4 rounded-2xl transition-all shadow-[0_0_20px_rgba(37,99,235,0.2)] active:scale-95"
                >
                  VERIFIKASI KODE
                </button>
              </div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-6 text-center space-y-2"
              >
                <p className="text-[10px] font-bold text-blue-400 tracking-[0.3em] uppercase">Tiket Aktif</p>
                <h4 className="text-2xl font-black italic tracking-tighter">{activeCode}</h4>
                <p className="text-[10px] text-white/40 font-medium">SIAP UNTUK DIPUTAR!</p>
              </motion.div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-6">
            <div className="bg-white/[0.02] backdrop-blur-3xl border border-white/10 p-6 md:p-8 rounded-[2rem] shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <History className="text-white/40 w-5 h-5" />
                  <h2 className="text-sm font-bold uppercase tracking-widest">Recent Wins</h2>
                </div>
                <span className="text-[10px] font-mono text-white/20">{history.length} ITEMS</span>
              </div>
              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {history.length === 0 ? (
                    <motion.p 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-white/20 text-xs font-mono italic"
                    >
                      WAITING FOR WINNERS...
                    </motion.p>
                  ) : (
                    history.map((item, idx) => (
                      <motion.div 
                        key={`${item.id}-${idx}`}
                        initial={{ opacity: 0, scale: 0.9, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="group flex items-center justify-between p-3 md:p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/20 transition-all"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-1.5 h-1.5 rounded-full shadow-[0_0_8px_currentColor]" style={{ color: item.color, backgroundColor: item.color }} />
                          <span className="text-[10px] md:text-xs font-bold tracking-tight uppercase">{item.name}</span>
                        </div>
                        <Trophy className="w-3 h-3 text-white/20 group-hover:text-yellow-500 transition-colors" />
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Prize Legend */}
            <div className="bg-white/[0.02] backdrop-blur-3xl border border-white/10 p-6 md:p-8 rounded-[2rem] shadow-2xl">
              <div className="flex items-center gap-3 mb-6">
                <Gift className="text-white/40 w-5 h-5" />
                <h2 className="text-sm font-bold uppercase tracking-widest">Prize List</h2>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {shuffledPrizes.map((prize) => (
                  <div key={prize.id} className="flex items-center gap-4 p-2 md:p-3 rounded-xl bg-white/5 border border-white/5">
                    <div className="w-7 h-7 md:w-8 md:h-8 rounded-lg flex items-center justify-center font-black text-[10px] md:text-sm" style={{ backgroundColor: prize.color, color: prize.textColor }}>
                      {PRIZES.findIndex(p => p.id === prize.id) + 1}
                    </div>
                    <span className="text-[10px] md:text-xs font-bold uppercase tracking-tight text-white/70">{prize.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel: The Modern Wheel */}
        <div className="lg:col-span-8 flex flex-col items-center justify-center order-1 lg:order-2">
          <div className="relative">
            
            {/* Modern Pointer (Arrow) */}
            <div className="absolute top-[-30px] left-1/2 -translate-x-1/2 z-50">
              <motion.div 
                animate={isSpinning ? { y: [0, -5, 0] } : {}}
                transition={{ repeat: Infinity, duration: 0.2 }}
                className="relative flex flex-col items-center"
              >
                {/* Neon Arrow Head */}
                <div className="w-10 h-12 bg-white rounded-2xl shadow-[0_0_30px_rgba(255,255,255,0.5)] flex items-center justify-center border-4 border-black">
                   <ChevronDown className="w-6 h-6 text-black stroke-[3]" />
                </div>
                {/* Arrow Stem/Glow */}
                <div className="w-1 h-4 bg-gradient-to-b from-white to-transparent opacity-50" />
              </motion.div>
            </div>

            {/* Wheel Container with Modern Aesthetics */}
            <div className="relative p-2 md:p-4 rounded-full bg-gradient-to-br from-white/10 to-transparent border border-white/10 shadow-2xl">
              <div 
                className="relative rounded-full p-2 md:p-3 bg-black shadow-[inset_0_0_60px_rgba(0,0,0,0.8)]"
                style={{ 
                  width: 'min(85vw, 520px)', 
                  height: 'min(85vw, 520px)' 
                }}
              >
                
                {/* Outer Ring with Lights */}
                <div className="absolute inset-0 rounded-full border-[8px] md:border-[12px] border-[#1a1a1a] shadow-[0_0_40px_rgba(0,0,0,0.5)]" />
                
                {/* Decorative LED dots */}
                {[...Array(24)].map((_, i) => (
                  <div 
                    key={i}
                    className={`absolute w-1 h-1 md:w-1.5 md:h-1.5 rounded-full z-20 ${isSpinning ? 'animate-pulse' : ''}`}
                    style={{
                      top: '50%',
                      left: '50%',
                      transform: `rotate(${i * 15}deg) translate(0, calc(min(85vw, 520px) / -2 + 6px))`,
                      backgroundColor: i % 2 === 0 ? '#3b82f6' : '#ffffff',
                      boxShadow: i % 2 === 0 ? '0 0 10px #3b82f6' : '0 0 10px #ffffff'
                    }}
                  />
                ))}

                {/* The Rotating Wheel */}
                <motion.div
                  animate={controls}
                  className="relative w-full h-full rounded-full overflow-hidden"
                  style={{ transformOrigin: 'center center' }}
                >
                  <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                    {PRIZES.map((prize, index) => {
                      const angle = 360 / PRIZES.length;
                      const startAngle = index * angle;
                      const endAngle = (index + 1) * angle;
                      
                      const x1 = 50 + 50 * Math.cos((Math.PI * startAngle) / 180);
                      const y1 = 50 + 50 * Math.sin((Math.PI * startAngle) / 180);
                      const x2 = 50 + 50 * Math.cos((Math.PI * endAngle) / 180);
                      const y2 = 50 + 50 * Math.sin((Math.PI * endAngle) / 180);
                      
                      return (
                        <g key={prize.id}>
                          <path
                            d={`M 50 50 L ${x1} ${y1} A 50 50 0 0 1 ${x2} ${y2} Z`}
                            fill={prize.color}
                            className="transition-all duration-500"
                            stroke="rgba(0,0,0,0.2)"
                            strokeWidth="0.2"
                          />
                          <g transform={`rotate(${startAngle + angle / 2} 50 50)`}>
                            <text
                              x="85"
                              y="50"
                              fill={prize.textColor}
                              fontSize="10"
                              fontWeight="900"
                              textAnchor="middle"
                              alignmentBaseline="middle"
                              className="select-none uppercase italic tracking-tighter"
                              style={{ 
                                filter: 'drop-shadow(0px 0px 2px rgba(0,0,0,0.2))',
                                paintOrder: 'stroke fill',
                                stroke: prize.textColor === '#000000' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
                                strokeWidth: '0.1px'
                              }}
                              transform={`rotate(90 85 50)`}
                            >
                              {index + 1}
                            </text>
                          </g>
                        </g>
                      );
                    })}
                  </svg>
                  
                  {/* Inner Glass Overlay for Depth */}
                  <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-black/40 via-transparent to-white/10 pointer-events-none" />
                </motion.div>

                {/* Center Hub - Modern Minimalist */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-24 h-24 rounded-full bg-[#050505] border-4 border-white/10 shadow-2xl flex items-center justify-center z-40">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-white/10 to-transparent flex items-center justify-center border border-white/5">
                      <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_15px_#3b82f6] animate-ping" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Spin Button - Floating Action */}
            <div className="absolute bottom-[-30px] md:bottom-[-40px] left-1/2 -translate-x-1/2 z-50">
              <button
                onClick={spinWheel}
                disabled={isSpinning || !activeCode}
                className={`group relative px-8 md:px-12 py-4 md:py-5 rounded-full font-black text-xs md:text-sm tracking-[0.3em] uppercase transition-all transform active:scale-95 overflow-hidden ${
                  isSpinning || !activeCode
                  ? 'bg-white/5 text-white/20 cursor-not-allowed' 
                  : 'bg-white text-black hover:shadow-[0_0_40px_rgba(255,255,255,0.3)]'
                }`}
              >
                <span className="relative z-10 flex items-center gap-3">
                  {isSpinning ? 'Spinning...' : !activeCode ? 'Masukkan Kode' : 'Spin Now'}
                  {!isSpinning && activeCode && <RotateCcw className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />}
                </span>
                {!isSpinning && activeCode && (
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                )}
              </button>
            </div>
          </div>

          {/* Winner Reveal - High Impact */}
          <div className="mt-24 h-32 flex items-center justify-center w-full">
            <AnimatePresence>
              {winner && (
                <motion.div
                  initial={{ opacity: 0, y: 40, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.9 }}
                  className="text-center space-y-2"
                >
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    className="h-px bg-gradient-to-r from-transparent via-blue-500 to-transparent mx-auto mb-4"
                  />
                  <p className="text-blue-400 font-black text-[10px] tracking-[0.4em] uppercase">Winner Unlocked</p>
                  <h3 className="text-4xl min-[400px]:text-5xl sm:text-7xl md:text-9xl font-black tracking-tighter uppercase italic bg-gradient-to-b from-white to-white/40 bg-clip-text text-transparent">
                    {winner.name}
                  </h3>
                  <motion.div 
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="text-[10px] font-mono text-white/20 tracking-widest"
                  >
                    CLAIM YOUR PRIZE AT THE DESK
                  </motion.div>
                </motion.div>
              )}
              {!winner && !isSpinning && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center gap-2"
                >
                  <div className="flex gap-1">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="w-1 h-1 rounded-full bg-white/20 animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
                    ))}
                  </div>
                  <p className="text-[10px] font-bold tracking-[0.5em] text-white/20 uppercase">Waiting for Spin</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Footer Branding */}
      <div className="fixed bottom-8 left-8 flex items-center gap-4 opacity-20 hover:opacity-100 transition-opacity">
        <div className="h-px w-12 bg-white" />
        <span className="text-[10px] font-black tracking-[0.3em] uppercase">2026 Edition</span>
      </div>
    </div>
  );
}
