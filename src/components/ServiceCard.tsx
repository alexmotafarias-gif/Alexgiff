import React from 'react';
import { ArrowRight } from 'lucide-react';
import { ServiceCategory } from '../types';

interface ServiceCardProps {
  key?: string;
  category: ServiceCategory;
  onSelect: (category: ServiceCategory) => void;
}

export function ServiceCard({ category, onSelect }: ServiceCardProps) {
  const minPriceDisplay = category.minPrice ? `A partir de R$ ${category.minPrice}` : 'Consulte opções';

  return (
    <div
      id={`service-card-${category.id}`}
      onClick={() => onSelect(category)}
      className="group relative flex flex-col bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-md hover:border-emerald-500/50 transition-all duration-200 cursor-pointer active:scale-[0.98]"
    >
      {/* Image container with price badge */}
      <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] bg-slate-100 overflow-hidden">
        <img
          src={category.image}
          alt={category.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        <div className="absolute top-2.5 left-2.5">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-950/85 backdrop-blur-sm text-emerald-300 shadow-sm border border-emerald-700/40">
            {category.badge}
          </span>
        </div>
      </div>

      {/* Card Info & Action */}
      <div className="p-3.5 flex flex-col justify-between flex-1">
        <div>
          <h3 className="font-bold text-slate-900 text-base group-hover:text-emerald-800 transition-colors">
            {category.title}
          </h3>
          <p className="text-xs font-medium text-emerald-700 mt-0.5">
            {minPriceDisplay}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between pt-2 border-t border-slate-100">
          <span className="text-[11px] font-medium text-slate-400">
            {category.options.length} {category.options.length === 1 ? 'opção' : 'opções'}
          </span>
          <button
            type="button"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-800 group-hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors"
          >
            <span>Agendar</span>
            <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
}

