import { Compass } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-900 bg-slate-950/80 mt-20 py-10 text-xs text-slate-500 font-mono">
      <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6 text-center md:text-left">
        <div className="flex flex-col items-center md:items-start gap-2">
          <div className="flex items-center gap-2 text-white font-mono font-bold">
            <Compass className="w-4 h-4 text-amber-500" />
            RentiGo Systems
          </div>
          <p className="text-[11px] text-slate-500">
            Enterprise Vehicle Operations & Smart Rental Management Gateway.
          </p>
        </div>
        
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-slate-400">
          <span>React 19 Core</span>
          <span>•</span>
          <span>Express Rest v1 API</span>
          <span>•</span>
          <span>Vite Sandbox Runtime</span>
          <span>•</span>
          <span>Tailwind CSS</span>
        </div>

        <p className="text-[10px] text-slate-600">
          © {new Date().getFullYear()} RentiGo Corporation. All compliance vectors verified.
        </p>
      </div>
    </footer>
  );
}
