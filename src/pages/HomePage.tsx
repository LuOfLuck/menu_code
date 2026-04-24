import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { QrCode, Smartphone, Settings, ArrowRight, Store, CheckCircle, MessageCircle } from 'lucide-react';
import { isAuthenticated } from '@/lib/supabase-api';
import { initializeDemoData } from '@/lib/database';
import { isSupabaseConfigured } from '@/lib/supabase';
import { Helmet } from 'react-helmet-async';

export function HomePage() {
  const navigate = useNavigate();
  const [_usingSupabase, setUsingSupabase] = useState(false);
  
  useEffect(() => {
    const configured = isSupabaseConfigured();
    setUsingSupabase(configured);
    if (!configured) {
      initializeDemoData();
    }
  }, []);

  const handleAdminClick = async () => {
    const authenticated = await isAuthenticated();
    if (authenticated) {
      navigate('/admin');
    } else {
      navigate('/login');
    }
  };

  const handleViewDemo = () => {
    navigate('/menu/la-casa-de-la-pasta');
  };
  const handleContactDev = () => {
  // Opción 1: WhatsApp
  window.open('https://wa.me/113867910?text=Hola!%20Quiero%20crear%20mi%20menú%20digital', '_blank');
  
  // Opción 2: Email
  // window.location.href = 'mailto:tuemail@ejemplo.com?subject=Quiero crear mi menú digital';
  
  // Opción 3: Formulario
  // navigate('/contacto');
}; console.log("dsd")

  return (
    <>
      <Helmet>
        <title>Menú Digital | Crea tu Carta QR para Restaurante</title>
        <meta name="description" content="Digitaliza tu catálogo en minutos. Crea un QR interactivo, gestiona productos, categorías y precios en tiempo real para aumentar tus ventas." />
        <meta property="og:title" content="Gestor de Menú Digital | Crea tu Carta QR" />
        <meta property="og:description" content="La forma más fácil y rápida de gestionar el menú de tu restaurante." />
        <meta property="og:url" content="https://menu.luofluck.com/" />
      </Helmet>
      
      <div>
            <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Navigation */}
      <nav className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Store className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl">MenuDigital Pro</span>
            </div>
            <div className="flex items-center gap-4">

              <Button variant="wts" onClick={handleContactDev}>
              <MessageCircle className="w-5 h-5" />
                Contratar
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
            Tu Menú Digital en segundos
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Mostra un menú digital profesional para tu restaurante. 
            Tus clientes escanean el QR y ven tu menú al instante.
          </p>
          <div className="flex flex-col sm:flex-row gap- justify-center">
            <Button size="lg" onClick={handleViewDemo} className="gap-2">
              <QrCode className="w-5 h-5" />
              Ver Menú de Demo
            </Button>
            <Button size="lg" variant="outline" onClick={handleAdminClick} className="gap-2">
              <Settings className="w-5 h-5" />
              Ir al Panel
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">¿Cómo funciona?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card>
              <CardContent className="pt-6 text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Settings className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">1. Configura</h3>
                <p className="text-gray-600">
                  Agrega categorías y productos desde el panel de administración.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <QrCode className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">2. Descarga tu QR</h3>
                <p className="text-gray-600">
                  Genera y descarga el código QR de tu menú para imprimirlo o compartirlo.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Smartphone className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">3. Tus clientes escanean</h3>
                <p className="text-gray-600">
                  Los clientes escanean el QR y ven tu menú completo en su celular.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Demo Section */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-r from-primary to-primary/80 rounded-2xl p-8 sm:p-12 text-white text-center">
            <h2 className="text-3xl font-bold mb-4">¿Querés ver cómo queda?</h2>
            <p className="text-lg opacity-90 mb-6">
              Explorá el menú de demo de "La casa de pastas"
            </p>
            <Button 
              size="lg" 
              variant="secondary" 
              onClick={handleViewDemo}
              className="gap-2"
            >
              Ver Menú de Demo
              <ArrowRight className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </section>

      {/* Features List */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Características</h2>
          <div className="grid sm:grid-cols-2 gap-6">
            {[
              'Menú personalizado con tu marca',
              'Botón de WhatsApp para pedidos',
              'Gestión de stock en tiempo real',
              'Editor de precios tipo Excel',
              'Categorías ordenables',
              'Código QR personalizado',
              '100% responsive',
              'Sin comisiones por pedido',
            ].map((feature, index) => (
              <div key={index} className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                <span className="text-gray-700">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t">
        <div className="max-w-6xl mx-auto text-center text-gray-500">
          <p>MenuDigital Pro - Sistema de Menús Digitales para Restaurantes</p>

        </div>
      </footer>
    </div>
      </div>
    </>
  );
}
