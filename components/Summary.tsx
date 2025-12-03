import React from 'react';
import { GroundingChunk } from '../types';
import { Sparkles, Link as LinkIcon, ExternalLink } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface SummaryProps {
  text: string;
  sources: GroundingChunk[];
}

const Summary: React.FC<SummaryProps> = ({ text, sources }) => {
  return (
    <div className="space-y-6">
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-card border border-white/60 relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-indigo-400 via-purple-400 to-pink-400"></div>
        
        <div className="flex items-center gap-2 mb-4">
            <div className="p-2 bg-indigo-50/50 rounded-lg text-indigo-600">
                <Sparkles size={18} />
            </div>
            <h3 className="font-display font-bold text-slate-900 text-lg">Market Snapshot</h3>
        </div>
        
        <div className="prose prose-sm prose-slate text-slate-600 max-w-none leading-relaxed prose-strong:text-slate-800 prose-headings:font-display">
            <ReactMarkdown>{text.split('|||')[0]}</ReactMarkdown>
        </div>
      </div>

      {sources.length > 0 && (
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-card border border-white/60">
          <div className="flex items-center justify-between mb-4">
             <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Verified Sources</h3>
             <span className="bg-white text-indigo-500 border border-indigo-100 px-2 py-1 rounded text-[10px] font-bold">{sources.length}</span>
          </div>
          
          <div className="flex flex-col gap-2">
            {sources.map((chunk, idx) => {
                if (!chunk.web?.uri) return null;
                const hostname = new URL(chunk.web.uri).hostname.replace('www.', '');
                return (
                  <a 
                    key={idx} 
                    href={chunk.web.uri} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-3 rounded-2xl hover:bg-white transition-all border border-transparent hover:border-white/80 hover:shadow-sm group"
                  >
                    <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-all shrink-0">
                        <LinkIcon size={14} />
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-slate-700 truncate group-hover:text-indigo-700 transition-colors">
                            {chunk.web.title}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate flex items-center gap-1 mt-0.5">
                            {hostname} <ExternalLink size={10} />
                        </div>
                    </div>
                  </a>
                );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Summary;