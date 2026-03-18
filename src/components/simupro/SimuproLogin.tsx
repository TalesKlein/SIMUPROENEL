import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Zap, ArrowRight, Info, Sparkles, TrendingUp, X } from 'lucide-react';
import { toast } from 'sonner';
import enelLogo from 'figma:asset/d9061d8b1a02766f69b602a3626acd533c2bacc2.png';
import { phpLogin } from '../../utils/phpApi';

interface SimuproLoginProps {
  onLogin: (user: any, profile: any) => void;
}

export function SimuproLogin({ onLogin }: SimuproLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [supportForm, setSupportForm] = useState({
    name: '',
    email: '',
    message: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error('Por favor ingresa email y contraseña');
      return;
    }

    setIsLoading(true);

    try {
      const response = await phpLogin(email, password);

      const user = {
        id: String(response.user.id),
        email: response.user.email,
        created_at: new Date().toISOString(),
      };

      const profile = {
        id: String(response.user.id),
        email: response.user.email,
        full_name: response.user.full_name,
        company: 'Enel Chile',
        role: response.user.role || 'admin',
        avatar_url: null,
      };

      localStorage.setItem('simupro_token', response.token);
      toast.success('¡Bienvenido a SIMUPRO!');
      onLogin(user, profile);
    } catch (error) {
      toast.error('No fue posible iniciar sesion', {
        description: error instanceof Error ? error.message : 'Error desconocido',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!supportForm.name || !supportForm.email || !supportForm.message) {
      toast.error('Por favor completa todos los campos');
      return;
    }

    // Simular envío de solicitud de soporte
    toast.success('Solicitud de soporte enviada. Te contactaremos pronto.');
    setShowSupportModal(false);
    setSupportForm({ name: '', email: '', message: '' });
  };

  const recentUpdates = [
    {
      icon: Sparkles,
      title: 'Nueva Sección $ Energía',
      description: 'Gestión centralizada de precios base con mapa interactivo',
      date: 'Enero 2026',
      type: 'feature'
    },
    {
      icon: TrendingUp,
      title: 'Gráficos de GWh Mejorados',
      description: 'Dashboard con análisis visual de energía ofertada y adjudicada',
      date: 'Enero 2026',
      type: 'improvement'
    },
    {
      icon: Info,
      title: 'Gestión de Versiones de Propuestas',
      description: 'Edita propuestas y crea nuevas versiones manteniendo el historial',
      date: 'Enero 2026',
      type: 'feature'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-cyan-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Logo y Header */}
        <div className="text-center space-y-4">
          <div className="flex justify-center mb-6">
            <img 
              src={enelLogo} 
              alt="Enel Logo" 
              className="h-20 object-contain"
            />
          </div>
          
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20">
            <div className="flex items-center justify-center gap-3 mb-2">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-white">SIMUPRO</h1>
            </div>
            <p className="text-cyan-200 text-sm">
              Sistema de Gestión y Cotización de Suministro Eléctrico
            </p>
          </div>
        </div>

        {/* Card de Login */}
        <Card className="border-2 border-white/20 shadow-2xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Iniciar Sesión</CardTitle>
            <CardDescription>
              Ingresa tus credenciales para acceder al sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Nota de demo */}
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex gap-2 text-sm">
                <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-blue-900">
                  <p className="font-semibold mb-1">Modo Demo</p>
                  <p className="text-xs">Email: <code className="bg-blue-100 px-1 rounded">demo@enel.com</code></p>
                  <p className="text-xs">Password: <code className="bg-blue-100 px-1 rounded">enel2026</code></p>
                </div>
              </div>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="demo@enel.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11"
                />
              </div>

              <Button
                type="submit"
                className="w-full h-11 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-base font-semibold"
                size="lg"
                disabled={isLoading}
              >
                {isLoading ? 'Cargando...' : 'Ingresar al Sistema'}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-gray-200 text-center space-y-2">
              <p className="text-xs text-gray-500">
                ¿Problemas para acceder?{' '}
                <button 
                  onClick={() => setShowSupportModal(true)}
                  className="text-blue-600 hover:underline font-medium"
                  type="button"
                >
                  Contactar soporte
                </button>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Novedades del Sistema */}
        <Card className="border-2 border-white/20 shadow-2xl bg-gradient-to-br from-white to-blue-50">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-xl font-bold flex items-center justify-center gap-2">
              <Zap className="w-6 h-6 text-yellow-500" />
              Novedades del Sistema
            </CardTitle>
            <CardDescription>Últimas actualizaciones y mejoras</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentUpdates.map((update, index) => {
              const Icon = update.icon;
              return (
                <div
                  key={index}
                  className="flex items-start gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all"
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    update.type === 'feature' 
                      ? 'bg-green-100 text-green-600' 
                      : 'bg-blue-100 text-blue-600'
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-semibold text-gray-900 leading-tight">
                        {update.title}
                      </h4>
                      <span className="text-xs text-gray-500 whitespace-nowrap">
                        {update.date}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                      {update.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-white/60 text-xs">
          <p>SIMUPRO v2.0 • Enel Chile</p>
          <p className="mt-1">© 2026 Todos los derechos reservados</p>
        </div>
      </div>

      {/* Modal de Soporte */}
      {showSupportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg">
            <CardHeader className="relative">
              <button
                onClick={() => setShowSupportModal(false)}
                className="absolute right-4 top-4 p-1 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
              <CardTitle className="text-xl">Contactar Soporte Técnico</CardTitle>
              <CardDescription>
                Describe tu problema y te contactaremos a la brevedad
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSupportSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="support-name">Nombre Completo</Label>
                  <Input
                    id="support-name"
                    type="text"
                    placeholder="Juan Pérez"
                    value={supportForm.name}
                    onChange={(e) => setSupportForm({ ...supportForm, name: e.target.value })}
                    className="h-11"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="support-email">Correo Electrónico</Label>
                  <Input
                    id="support-email"
                    type="email"
                    placeholder="tu.correo@enel.com"
                    value={supportForm.email}
                    onChange={(e) => setSupportForm({ ...supportForm, email: e.target.value })}
                    className="h-11"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="support-message">Mensaje Breve del Problema</Label>
                  <textarea
                    id="support-message"
                    placeholder="Describe el problema que estás experimentando..."
                    value={supportForm.message}
                    onChange={(e) => setSupportForm({ ...supportForm, message: e.target.value })}
                    className="w-full min-h-[100px] px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    rows={4}
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowSupportModal(false)}
                    className="flex-1"
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
                  >
                    Enviar Solicitud
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
