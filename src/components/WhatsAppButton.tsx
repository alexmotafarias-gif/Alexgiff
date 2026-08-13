import React from 'react';
import { MessageSquare } from 'lucide-react';
import { CompanyConfig } from '../types';
import { getWhatsAppDirectUrl } from '../utils/storage';

interface WhatsAppButtonProps {
  config: CompanyConfig;
}

export function WhatsAppButton({ config }: WhatsAppButtonProps) {
  const waUrl = getWhatsAppDirectUrl(config.whatsappRaw);

  return (
    <div className="fixed bottom-4 right-4 z-40">
      <a
        id="floating-whatsapp-btn"
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-[#25D366] hover:bg-[#20ba5a] text-white shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all font-semibold text-xs sm:text-sm group border border-white/20"
        title="Falar no WhatsApp com a DR Limpa Tudo DF"
      >
        <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
          <MessageSquare className="w-4 h-4 fill-white text-[#25D366]" />
        </div>
        <div className="flex flex-col text-left">
          <span className="text-[10px] font-normal text-white/90 leading-none">Fale conosco</span>
          <span className="font-bold text-xs sm:text-sm leading-tight">{config.phone}</span>
        </div>
      </a>
    </div>
  );
}
