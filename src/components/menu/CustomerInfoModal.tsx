import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { User, Phone, MessageSquare, Loader2, Check } from 'lucide-react';

interface CustomerInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { name: string; phone?: string; notes?: string }) => void;
  isLoading?: boolean;
  isSuccess?: boolean;
}

export function CustomerInfoModal({ 
  isOpen, 
  onClose, 
  onSubmit, 
  isLoading = false,
  isSuccess = false 
}: CustomerInfoModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [nameError, setNameError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      setNameError('Por favor ingresa tu nombre');
      return;
    }
    
    setNameError('');
    onSubmit({ 
      name: name.trim(), 
      phone: phone.trim() || undefined, 
      notes: notes.trim() || undefined 
    });
  };

  const handleClose = () => {
    if (!isLoading) {
      setName('');
      setPhone('');
      setNotes('');
      setNameError('');
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden border border-[#e0e0e0] rounded-sm bg-white">
        {/* Contenido */}
        <div className="p-8">
          {isSuccess ? (
            // Estado de éxito
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-normal text-[#1a1a1a] tracking-wide uppercase mb-2">
                ¡Pedido Creado!
              </h3>
              <p className="text-[#888] text-sm">
                Tu pedido ha sido guardado. Ahora puedes enviarlo por WhatsApp.
              </p>
            </div>
          ) : (
            // Formulario
            <>
              {/* Título */}
              <DialogHeader className="mb-6">
                <DialogTitle className="text-xl font-normal text-[#1a1a1a] tracking-wide uppercase text-center">
                  Tus Datos
                </DialogTitle>
              </DialogHeader>
              
              {/* Decoración */}
              <div className="flex items-center justify-center gap-3 mb-6">
                <div className="w-8 h-px bg-[#1a1a1a]" />
                <div className="w-1.5 h-1.5 bg-[#1a1a1a] rounded-full" />
                <div className="w-8 h-px bg-[#1a1a1a]" />
              </div>

              <p className="text-[#888] text-center text-sm mb-6">
                Ingresa tus datos para que el restaurante pueda contactarte
              </p>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Nombre */}
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-xs uppercase tracking-widest text-[#666]">
                    Nombre <span className="text-[#ff4444]">*</span>
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#aaa]" />
                    <Input
                      id="name"
                      type="text"
                      placeholder="Tu nombre"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (e.target.value.trim()) setNameError('');
                      }}
                      disabled={isLoading}
                      className={`
                        pl-10 py-5 rounded-sm border
                        focus:ring-0 focus:border-[#1a1a1a]
                        placeholder:text-[#ccc]
                        ${nameError ? 'border-[#ff4444]' : 'border-[#e0e0e0]'}
                      `}
                    />
                  </div>
                  {nameError && (
                    <p className="text-[#ff4444] text-xs">{nameError}</p>
                  )}
                </div>

                {/* Teléfono (opcional) */}
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-xs uppercase tracking-widest text-[#666]">
                    Teléfono <span className="text-[#aaa]"></span>
                  </Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#aaa]" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="Ej: 11 1234 5678"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      disabled={isLoading}
                      className="pl-10 py-5 rounded-sm border border-[#e0e0e0] focus:ring-0 focus:border-[#1a1a1a] placeholder:text-[#ccc]"
                    />
                  </div>
                </div>

                {/* Notas (opcional) */}
                <div className="space-y-2">
                  <Label htmlFor="notes" className="text-xs uppercase tracking-widest text-[#666]">
                    Notas <span className="text-[#aaa]">(opcional)</span>
                  </Label>
                  <div className="relative">
                    <MessageSquare className="absolute left-3 top-3 w-4 h-4 text-[#aaa]" />
                    <Textarea
                      id="notes"
                      placeholder="Numero de mesa, aclaración..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      disabled={isLoading}
                      rows={3}
                      className="pl-10 py-3 rounded-sm border border-[#e0e0e0] focus:ring-0 focus:border-[#1a1a1a] placeholder:text-[#ccc] resize-none"
                    />
                  </div>
                </div>

                {/* Botón */}
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full gap-3 text-white py-5 rounded-sm font-normal text-sm uppercase tracking-[0.2em] transition-all duration-300 bg-[#1a1a1a] hover:bg-[#333] disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Creando pedido...
                    </>
                  ) : (
                    'Continuar'
                  )}
                </Button>
              </form>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
