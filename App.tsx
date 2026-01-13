
import React, { useState, useRef, useEffect } from 'react';
import { Button } from './components/Button';

type Language = 'zh' | 'en';

const translations = {
  zh: {
    title: "文字翻轉器",
    subtitle: "輸入任何文字或網址，立即生成 180 度翻轉的圖片。",
    label: "輸入文字 / 網址",
    placeholder: "在此貼上網址或輸入文字...",
    generateBtn: "翻轉 180° 並製作圖片",
    saveBtn: "儲存到相簿",
    previewTitle: "輸出預覽",
    statusInitial: "輸入文字或網址來開始",
    statusGenerating: "正在生成翻轉圖片...",
    statusReady: "圖片已就緒！",
    statusError: "製作圖片時出錯，請再試一次。",
    note: "以上是旋轉 180 度的文字圖片。在手機上可長按圖片儲存。",
    footer: "文字翻轉器 • 行動工具 • "
  },
  en: {
    title: "FlipText",
    subtitle: "Enter any text or URL to generate an upside-down (180°) image instantly.",
    label: "Your Text / URL",
    placeholder: "Paste your URL or type something here...",
    generateBtn: "Flip 180° & Create Image",
    saveBtn: "Save to Photo Gallery",
    previewTitle: "Output Preview",
    statusInitial: "Enter text or a URL to flip it",
    statusGenerating: "Generating flipped image...",
    statusReady: "Image Ready!",
    statusError: "Error creating image. Please try again.",
    note: "The image above is 180-degree rotated text. On mobile, you can long-press the image to save.",
    footer: "FLIPTEXT • MOBILE UTILITY • "
  }
};

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('zh');
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState(translations.zh.statusInitial);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const t = translations[lang];

  // 清除舊的 Object URL 以釋放記憶體
  useEffect(() => {
    return () => {
      if (generatedImageUrl && generatedImageUrl.startsWith('blob:')) {
        URL.revokeObjectURL(generatedImageUrl);
      }
    };
  }, [generatedImageUrl]);

  useEffect(() => {
    if (!isProcessing) {
      setStatusMessage(generatedImageUrl ? t.statusReady : t.statusInitial);
    }
  }, [lang, isProcessing, generatedImageUrl]);

  const generateFlippedImage = () => {
    if (!inputText.trim()) return;

    // 關鍵修正 1：開始製作前立即清空舊圖狀態，避免下載到舊檔
    if (generatedImageUrl && generatedImageUrl.startsWith('blob:')) {
      URL.revokeObjectURL(generatedImageUrl);
    }
    setGeneratedImageUrl(null);
    setIsProcessing(true);
    setStatusMessage(t.statusGenerating);
    
    // 使用 requestAnimationFrame 確保 UI 更新後再執行耗時運算
    requestAnimationFrame(() => {
      setTimeout(() => {
        try {
          const canvas = canvasRef.current;
          if (!canvas) return;
          const ctx = canvas.getContext('2d');
          if (!ctx) return;

          const fontSize = 60;
          ctx.font = `bold ${fontSize}px "Inter", "Segoe UI", Roboto, sans-serif`;
          
          // 計算文字寬度（全部放在同一行）
          const metrics = ctx.measureText(inputText);
          const padding = 120;
          const width = Math.max(800, metrics.width + padding);
          const height = 400; 
          
          canvas.width = width;
          canvas.height = height;

          // 重新設定 Canvas 屬性
          ctx.font = `bold ${fontSize}px "Inter", "Segoe UI", Roboto, sans-serif`;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
          ctx.fillStyle = '#000000';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          // 翻轉邏輯
          ctx.translate(width / 2, height / 2);
          ctx.rotate(Math.PI); 

          // 繪製文字
          ctx.fillText(inputText, 0, 0);

          // 關鍵修正 2：改用 Blob 方式處理，解決大型 Data URL 下載失敗問題
          canvas.toBlob((blob) => {
            if (blob) {
              const url = URL.createObjectURL(blob);
              setGeneratedImageUrl(url);
              setIsProcessing(false);
              setStatusMessage(t.statusReady);
            }
          }, 'image/png');

        } catch (error) {
          console.error(error);
          setStatusMessage(t.statusError);
          setIsProcessing(false);
        }
      }, 50);
    });
  };

  const handleDownload = () => {
    if (!generatedImageUrl) return;
    
    // 建立一個臨時的下載連結
    const link = document.createElement('a');
    link.href = generatedImageUrl;
    // 設定檔名，包含時間戳避免重複
    link.download = `fliptext-${Date.now()}.png`;
    
    // 針對行動裝置優化：模擬點擊
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen flex flex-col items-center bg-slate-50 p-4 md:p-8 relative">
      {/* 語言切換選單 */}
      <div className="absolute top-6 right-6 z-50">
        <button 
          onClick={() => setShowLangMenu(!showLangMenu)}
          className="bg-white p-3 rounded-full shadow-md border border-slate-200 hover:bg-slate-50 transition-all text-slate-700 focus:outline-none"
        >
          <i className="fa-solid fa-globe text-xl"></i>
        </button>
        {showLangMenu && (
          <div className="absolute right-0 mt-2 w-32 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in duration-200">
            <button 
              onClick={() => { setLang('zh'); setShowLangMenu(false); }}
              className={`w-full text-left px-4 py-3 text-sm hover:bg-slate-50 transition-colors ${lang === 'zh' ? 'font-bold text-slate-900 bg-slate-50' : 'text-slate-600'}`}
            >
              繁體中文
            </button>
            <button 
              onClick={() => { setLang('en'); setShowLangMenu(false); }}
              className={`w-full text-left px-4 py-3 text-sm hover:bg-slate-50 transition-colors ${lang === 'en' ? 'font-bold text-slate-900 bg-slate-50' : 'text-slate-600'}`}
            >
              English
            </button>
          </div>
        )}
      </div>

      {/* 標題區 */}
      <header className="w-full max-w-2xl flex flex-col items-center mb-8 pt-10">
        <div className="bg-slate-900 text-white w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-4 rotate-180 shadow-lg">
          <i className="fa-solid fa-font"></i>
        </div>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">{t.title}</h1>
        <p className="text-slate-500 text-center px-4 max-w-md leading-relaxed">
          {t.subtitle}
        </p>
      </header>

      {/* 輸入區 */}
      <main className="w-full max-w-2xl bg-white rounded-3xl shadow-xl shadow-slate-200 border border-slate-100 p-6 md:p-10 mb-8 transition-all">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <label htmlFor="inputText" className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">
              {t.label}
            </label>
            <div className="relative">
              <input
                id="inputText"
                type="text"
                placeholder={t.placeholder}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent transition-all text-lg"
              />
            </div>
          </div>

          <Button 
            onClick={generateFlippedImage} 
            isLoading={isProcessing}
            className="w-full py-5 text-lg bg-slate-900 hover:bg-black rounded-2xl shadow-none"
            disabled={!inputText.trim() || isProcessing}
          >
            <i className="fa-solid fa-arrows-rotate"></i>
            {t.generateBtn}
          </Button>
        </div>
      </main>

      {/* 預覽與下載區 */}
      {generatedImageUrl && !isProcessing && (
        <section className="w-full max-w-2xl animate-in fade-in slide-in-from-bottom-6 duration-700">
          <div className="bg-white rounded-3xl shadow-2xl shadow-slate-300 border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t.previewTitle}</span>
              <div className="flex gap-1">
                <div className="w-2 h-2 rounded-full bg-red-400"></div>
                <div className="w-2 h-2 rounded-full bg-amber-400"></div>
                <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
              </div>
            </div>
            <div className="p-6 flex flex-col items-center">
              {/* 加入橫向滾動容器以應對超長文字 */}
              <div className="w-full rounded-xl border border-slate-200 shadow-inner overflow-x-auto bg-white mb-8 p-4">
                <img 
                  src={generatedImageUrl} 
                  alt="Flipped Text Content" 
                  className="max-h-64 h-auto block mx-auto object-contain"
                />
              </div>
              
              <Button 
                variant="success" 
                onClick={handleDownload} 
                className="w-full py-5 text-xl font-bold shadow-xl shadow-emerald-100"
              >
                <i className="fa-solid fa-cloud-arrow-down"></i>
                {t.saveBtn}
              </Button>
              
              <p className="text-center text-xs text-slate-400 mt-6 leading-relaxed">
                {t.note}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* 狀態提示 */}
      {!generatedImageUrl && !isProcessing && (
         <div className="mt-4 text-slate-400 flex items-center gap-2 opacity-60">
           <i className="fa-solid fa-keyboard animate-pulse"></i>
           <span className="text-sm font-medium italic">{statusMessage}</span>
         </div>
      )}
      
      {isProcessing && (
        <div className="mt-4 text-blue-500 flex items-center gap-2">
           <i className="fa-solid fa-circle-notch animate-spin"></i>
           <span className="text-sm font-bold uppercase tracking-wider">{t.statusGenerating}</span>
        </div>
      )}

      {/* 隱藏的 Canvas 用於處理圖片 */}
      <canvas ref={canvasRef} className="hidden" />

      {/* 頁尾 */}
      <footer className="mt-auto py-10 text-slate-400 text-xs font-medium tracking-tight">
        {t.footer} {new Date().getFullYear()}
      </footer>
    </div>
  );
};

export default App;
