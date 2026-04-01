import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { Gift, RefreshCw } from 'lucide-react';

type Prize = {
  id: string;
  name: string;
  count: number;
  color: string;
};

const COLORS = [
  '#FF595E', '#FFCA3A', '#8AC926', '#1982C4', '#6A4C93',
  '#FF9F1C', '#2EC4B6', '#E71D36', '#011627', '#F15BB5',
  '#00F5D4', '#9B5DE5'
];

const INITIAL_PRIZES: Prize[] = [
  { id: '1', name: '洋蔥圈', count: 30, color: COLORS[0] },
  { id: '2', name: 'OREO小蛋糕', count: 20, color: COLORS[1] },
  { id: '3', name: '曼陀珠', count: 50, color: COLORS[2] },
  { id: '4', name: '小雞麵', count: 20, color: COLORS[3] },
  { id: '5', name: '玉米棒', count: 30, color: COLORS[4] },
  { id: '6', name: '漢堡糖', count: 30, color: COLORS[5] },
  { id: '7', name: '士力架巧克力', count: 20, color: COLORS[6] },
  { id: '8', name: '小熊軟糖', count: 20, color: COLORS[7] },
  { id: '9', name: 'Twix巧克力', count: 20, color: COLORS[8] },
  { id: '10', name: '巧克力酥片', count: 8, color: COLORS[9] },
  { id: '11', name: '甜筒餅乾', count: 20, color: COLORS[10] },
  { id: '12', name: '河馬餅', count: 10, color: COLORS[11] },
];

export default function App() {
  const [prizes, setPrizes] = useState<Prize[]>(INITIAL_PRIZES);
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [wonPrize, setWonPrize] = useState<Prize | null>(null);
  const [pendingWinner, setPendingWinner] = useState<Prize | null>(null);
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Draw the wheel
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    ctx.clearRect(0, 0, width, height);

    const total = prizes.reduce((sum, p) => sum + p.count, 0);
    if (total === 0) {
      // Draw empty wheel
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
      ctx.fillStyle = '#e5e7eb';
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#9ca3af';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('獎品已抽完', centerX, centerY);
      return;
    }

    let currentAngle = 0;

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(-Math.PI / 2); // Start at 12 o'clock

    prizes.forEach((p) => {
      const sliceAngle = (p.count / total) * 2 * Math.PI;
      
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, currentAngle, currentAngle + sliceAngle);
      ctx.closePath();
      
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      
      // Text
      ctx.save();
      ctx.rotate(currentAngle + sliceAngle / 2);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px sans-serif';
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 4;
      ctx.fillText(`${p.name} (${p.count})`, radius - 20, 0);
      ctx.restore();
      
      currentAngle += sliceAngle;
    });

    ctx.restore();
  }, [prizes]);

  const spin = () => {
    if (isSpinning || prizes.length === 0) return;
    setIsSpinning(true);

    const total = prizes.reduce((sum, p) => sum + p.count, 0);
    const random = Math.random() * total;
    
    let currentSum = 0;
    let winningPrize = prizes[0];
    let startAngle = 0;
    let endAngle = 0;

    for (const p of prizes) {
      const sliceAngle = (p.count / total) * 360;
      if (random >= currentSum && random < currentSum + p.count) {
        winningPrize = p;
        startAngle = (currentSum / total) * 360;
        endAngle = startAngle + sliceAngle;
        break;
      }
      currentSum += p.count;
    }

    // Target angle within the winning slice
    const padding = 2; // 2 degrees padding to avoid landing on borders
    const targetAngle = startAngle + padding + Math.random() * (endAngle - startAngle - 2 * padding);

    const currentMod = rotation % 360;
    const targetMod = 360 - targetAngle;
    let diff = targetMod - currentMod;
    if (diff < 0) diff += 360;
    
    const newRotation = rotation + diff + 360 * 5; // 5 extra spins

    setRotation(newRotation);
    setPendingWinner(winningPrize);
  };

  const handleSpinComplete = () => {
    if (!pendingWinner) return;
    
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 },
      colors: [pendingWinner.color, '#ffffff', '#FFD700']
    });

    setWonPrize(pendingWinner);
    
    setPrizes(prev => {
      return prev.map(p => {
        if (p.id === pendingWinner.id) {
          return { ...p, count: p.count - 1 };
        }
        return p;
      }).filter(p => p.count > 0);
    });
    
    setIsSpinning(false);
    setPendingWinner(null);
  };

  const confirmReset = () => {
    setPrizes(INITIAL_PRIZES);
    setRotation(0);
    setShowConfirmReset(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center py-12 px-4 font-sans overflow-x-hidden">
      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        
        {/* Left Column: Wheel */}
        <div className="flex flex-col items-center space-y-8">
          <div className="text-center">
            <h1 className="text-4xl font-extrabold text-slate-800 mb-2 tracking-tight">點心抽獎樂透</h1>
            <p className="text-slate-500">轉動輪盤，試試你的手氣！</p>
          </div>

          <div className="relative w-[400px] h-[400px] flex items-center justify-center">
            {/* Pointer */}
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[20px] border-r-[20px] border-t-[40px] border-l-transparent border-r-transparent border-t-red-500 z-20 drop-shadow-md" />
            
            <motion.canvas
              ref={canvasRef}
              width={400}
              height={400}
              className="rounded-full shadow-2xl"
              animate={{ rotate: rotation }}
              transition={{ duration: 5, ease: [0.2, 0.8, 0.2, 1] }}
              onAnimationComplete={handleSpinComplete}
            />
            
            {/* Center Button */}
            <button
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-white rounded-full shadow-xl flex flex-col items-center justify-center font-bold text-xl text-slate-800 hover:scale-105 active:scale-95 transition-transform disabled:opacity-50 disabled:cursor-not-allowed z-10 border-4 border-slate-100"
              onClick={spin}
              disabled={isSpinning || prizes.length === 0}
            >
              <Gift className="w-8 h-8 mb-1 text-red-500" />
              <span>抽獎</span>
            </button>
          </div>
        </div>

        {/* Right Column: Prize List */}
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-800">剩餘獎品</h2>
            <button 
              onClick={() => setShowConfirmReset(true)}
              className="flex items-center text-sm text-slate-500 hover:text-slate-800 transition-colors"
            >
              <RefreshCw className="w-4 h-4 mr-1" />
              重置
            </button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {prizes.map(prize => (
              <div 
                key={prize.id} 
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100"
              >
                <div className="flex items-center space-x-3">
                  <div 
                    className="w-4 h-4 rounded-full shadow-sm" 
                    style={{ backgroundColor: prize.color }}
                  />
                  <span className="font-medium text-slate-700">{prize.name}</span>
                </div>
                <span className="font-bold text-slate-900 bg-white px-3 py-1 rounded-full shadow-sm">
                  {prize.count}
                </span>
              </div>
            ))}
            {prizes.length === 0 && (
              <div className="col-span-1 sm:col-span-2 text-center py-8 text-slate-500">
                所有獎品都已經被抽完囉！
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Winner Modal */}
      {wonPrize && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl p-10 max-w-sm w-full text-center shadow-2xl"
          >
            <div className="w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-6 shadow-inner" style={{ backgroundColor: wonPrize.color }}>
              <Gift className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl font-bold mb-2 text-slate-800">恭喜中獎！</h2>
            <p className="text-slate-500 mb-6">你抽中了</p>
            <div className="text-4xl font-extrabold mb-8 text-slate-900" style={{ color: wonPrize.color }}>
              {wonPrize.name}
            </div>
            <button
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 px-8 rounded-2xl w-full transition-colors shadow-lg"
              onClick={() => setWonPrize(null)}
            >
              確定
            </button>
          </motion.div>
        </div>
      )}

      {/* Confirm Reset Modal */}
      {showConfirmReset && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl"
          >
            <h2 className="text-2xl font-bold mb-4 text-slate-800">確認重置</h2>
            <p className="text-slate-500 mb-8">確定要重置所有獎品數量嗎？這將會恢復到最初的狀態。</p>
            <div className="flex space-x-4">
              <button
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-4 rounded-xl transition-colors"
                onClick={() => setShowConfirmReset(false)}
              >
                取消
              </button>
              <button
                className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-4 rounded-xl transition-colors"
                onClick={confirmReset}
              >
                確定重置
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
