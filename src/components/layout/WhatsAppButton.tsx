import { motion } from "motion/react";
import { MessageCircle } from "lucide-react";

interface WhatsAppButtonProps {
  phoneNumber?: string;
  message?: string;
}

export default function WhatsAppButton({ 
  phoneNumber = "524777210130", 
  message = "Hola Bamboo! Me gustaría agendar una clase y recibir más información." 
}: WhatsAppButtonProps) {
  
  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;

  return (
    <motion.a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 20, delay: 1 }}
      className="fixed bottom-6 right-6 z-40 bg-[#25D366] hover:bg-[#20ba56] text-white p-4 rounded-full shadow-2xl flex items-center justify-center whatsapp-pulse transition-transform duration-300 hover:scale-110 active:scale-95 group cursor-pointer"
      id="whatsapp-floating-button"
      title="Platica con nosotros"
    >
      <MessageCircle className="w-7 h-7 text-white fill-white stroke-none" />
      <span className="absolute right-14 bg-negro text-calido text-xs font-medium py-1 px-3 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap border border-dorado/20 shadow-xl">
        Chatea con Bamboo
      </span>
    </motion.a>
  );
}
