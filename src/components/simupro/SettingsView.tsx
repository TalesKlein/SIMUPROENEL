import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Switch } from '../ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Badge } from '../ui/badge';
import { 
  User, 
  Bell, 
  Database, 
  Shield,
  Zap,
  Save,
  RefreshCw,
  UserPlus,
  Trash2
} from 'lucide-react';
import { toast } from 'sonner';

export function SettingsView() {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [powerBISync, setPowerBISync] = useState(true);
  const [autoSaveDrafts, setAutoSaveDrafts] = useState(true);

  const handleSaveSettings = () => {
    toast.success('Configuración guardada exitosamente');
  };

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">⚙️ Configuración del Sistema</h1>
        <p className="text-gray-600 text-lg">Administra las preferencias de tu cuenta y sistema</p>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <div className="flex justify-center">
          <TabsList className="grid grid-cols-5 max-w-4xl w-full">
            <TabsTrigger value="profile" className="text-sm">
              <User className="w-4 h-4 mr-2" />
              Perfil
            </TabsTrigger>
            <TabsTrigger value="notifications" className="text-sm">
              <Bell className="w-4 h-4 mr-2" />
              Notificaciones
            </TabsTrigger>
            <TabsTrigger value="integrations" className="text-sm">
              <Database className="w-4 h-4 mr-2" />
              Integraciones
            </TabsTrigger>
            <TabsTrigger value="security" className="text-sm">
              <Shield className="w-4 h-4 mr-2" />
              Seguridad
            </TabsTrigger>
            <TabsTrigger value="admin" className="text-sm">
              <Shield className="w-4 h-4 mr-2" />
              Super Admin
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Perfil */}
        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Información Personal</CardTitle>
              <CardDescription>Actualiza tu información de perfil</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nombre Completo</Label>
                  <Input id="name" defaultValue="Usuario Admin" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" defaultValue="admin@simupro.cl" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Teléfono</Label>
                  <Input id="phone" type="tel" defaultValue="+56 2 2345 6789" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company">Empresa</Label>
                  <Input id="company" defaultValue="SIMUPRO" />
                </div>
              </div>
              <Button onClick={handleSaveSettings} className="bg-blue-600 hover:bg-blue-700">
                <Save className="w-4 h-4 mr-2" />
                Guardar Cambios
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notificaciones */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Preferencias de Notificación</CardTitle>
              <CardDescription>Configura cómo y cuándo recibir notificaciones</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <Label htmlFor="email-notif" className="font-medium">
                    Notificaciones por Email
                  </Label>
                  <p className="text-sm text-gray-600 mt-1">
                    Recibe actualizaciones sobre propuestas por correo electrónico
                  </p>
                </div>
                <Switch
                  id="email-notif"
                  checked={emailNotifications}
                  onCheckedChange={setEmailNotifications}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <Label htmlFor="push-notif" className="font-medium">
                    Notificaciones Push
                  </Label>
                  <p className="text-sm text-gray-600 mt-1">
                    Recibe notificaciones en tiempo real en tu navegador
                  </p>
                </div>
                <Switch
                  id="push-notif"
                  checked={pushNotifications}
                  onCheckedChange={setPushNotifications}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <Label htmlFor="auto-save" className="font-medium">
                    Auto-guardado de Borradores
                  </Label>
                  <p className="text-sm text-gray-600 mt-1">
                    Guarda automáticamente tus propuestas cada 30 segundos
                  </p>
                </div>
                <Switch
                  id="auto-save"
                  checked={autoSaveDrafts}
                  onCheckedChange={setAutoSaveDrafts}
                />
              </div>

              <Button onClick={handleSaveSettings} className="bg-blue-600 hover:bg-blue-700">
                <Save className="w-4 h-4 mr-2" />
                Guardar Preferencias
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Integraciones */}
        <TabsContent value="integrations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Integraciones Externas</CardTitle>
              <CardDescription>Conecta SIMUPRO con tus herramientas favoritas</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 border-2 border-blue-200 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                    <Database className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <Label className="font-medium text-lg">Power BI</Label>
                    <p className="text-sm text-gray-600">
                      Sincronización automática de métricas y reportes
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      <span className="text-xs text-green-700 font-medium">Conectado</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={powerBISync}
                    onCheckedChange={setPowerBISync}
                  />
                  <Button variant="outline" size="sm">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Sincronizar
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 border-2 border-gray-200 rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                    <Zap className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <Label className="font-medium text-lg">API SIMUPRO</Label>
                    <p className="text-sm text-gray-600">
                      Integra SIMUPRO con tus sistemas personalizados
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      <span className="text-xs text-green-700 font-medium">API Key activa</span>
                    </div>
                  </div>
                </div>
                <Button variant="outline" size="sm">
                  Ver Documentación
                </Button>
              </div>

              <Card className="bg-slate-50">
                <CardContent className="pt-6">
                  <h4 className="font-semibold mb-4">Notificaciones Internas</h4>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Usuario responsable:</span>
                      <span className="font-medium">Daniela</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Email de notificaciones:</span>
                      <span className="font-medium">daniela@simupro.cl</span>
                    </div>
                    <Button variant="outline" size="sm" className="w-full mt-2">
                      Configurar Equipo
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Seguridad */}
        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Seguridad de la Cuenta</CardTitle>
              <CardDescription>Mantén tu cuenta segura</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="current-password">Contraseña Actual</Label>
                <Input id="current-password" type="password" placeholder="••••••••" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-password">Nueva Contraseña</Label>
                <Input id="new-password" type="password" placeholder="••••••••" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirmar Nueva Contraseña</Label>
                <Input id="confirm-password" type="password" placeholder="••••••••" />
              </div>
              <Button onClick={handleSaveSettings} className="bg-blue-600 hover:bg-blue-700">
                Actualizar Contraseña
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Sesiones Activas</CardTitle>
              <CardDescription>Administra tus sesiones activas</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div>
                    <p className="font-medium">Chrome en Windows</p>
                    <p className="text-sm text-gray-600">Santiago, Chile • Sesión actual</p>
                  </div>
                  <Badge className="bg-green-100 text-green-800">Activa</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Super Administrador */}
        <TabsContent value="admin" className="space-y-6">
          <Card className="border-red-200 bg-red-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-800">
                <Shield className="w-5 h-5" />
                Panel de Super Administrador
              </CardTitle>
              <CardDescription>
                Configuración avanzada del sistema. Solo usuarios con rol de Super Admin pueden acceder.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Gestión de Usuarios</CardTitle>
                  <CardDescription>Crear y administrar cuentas de usuario</CardDescription>
                </div>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <UserPlus className="w-4 h-4 mr-2" />
                  Nuevo Usuario
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Formulario de nuevo usuario */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border-2 border-dashed border-gray-300 rounded-lg">
                  <div className="space-y-2">
                    <Label htmlFor="new-user-name">Nombre Completo</Label>
                    <Input id="new-user-name" placeholder="Ej: Juan Pérez" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="new-user-email">Email</Label>
                    <Input id="new-user-email" type="email" placeholder="juan@empresa.cl" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="new-user-role">Rol</Label>
                    <select id="new-user-role" className="w-full px-3 py-2 border border-gray-300 rounded-md">
                      <option>Administrador</option>
                      <option>Usuario Estándar</option>
                      <option>Solo Lectura</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="new-user-password">Contraseña Temporal</Label>
                    <Input id="new-user-password" type="password" placeholder="••••••••" />
                  </div>
                  <div className="col-span-2">
                    <Button className="w-full bg-green-600 hover:bg-green-700">
                      <UserPlus className="w-4 h-4 mr-2" />
                      Crear Usuario
                    </Button>
                  </div>
                </div>

                {/* Lista de usuarios existentes */}
                <div className="space-y-3 mt-6">
                  <h4 className="font-semibold text-sm text-gray-700">Usuarios Existentes</h4>
                  
                  <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg bg-white">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                        A
                      </div>
                      <div>
                        <p className="font-medium">Admin Usuario</p>
                        <p className="text-sm text-gray-600">admin@simupro.cl</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className="bg-red-100 text-red-800">Super Admin</Badge>
                      <Badge className="bg-green-100 text-green-800">Activo</Badge>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg bg-white">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-cyan-600 rounded-full flex items-center justify-center text-white font-semibold">
                        D
                      </div>
                      <div>
                        <p className="font-medium">Daniela González</p>
                        <p className="text-sm text-gray-600">daniela@simupro.cl</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className="bg-blue-100 text-blue-800">Administrador</Badge>
                      <Badge className="bg-green-100 text-green-800">Activo</Badge>
                      <Button variant="ghost" size="sm">
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg bg-white">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                        M
                      </div>
                      <div>
                        <p className="font-medium">María López</p>
                        <p className="text-sm text-gray-600">maria@simupro.cl</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className="bg-gray-100 text-gray-800">Solo Lectura</Badge>
                      <Badge className="bg-green-100 text-green-800">Activo</Badge>
                      <Button variant="ghost" size="sm">
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Permisos del Sistema</CardTitle>
              <CardDescription>Configurar permisos por rol de usuario</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Super Admin */}
                <div className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-semibold">Super Administrador</h4>
                    <Badge className="bg-red-100 text-red-800">Todos los permisos</Badge>
                  </div>
                  <p className="text-sm text-gray-600">Acceso completo a todas las funcionalidades del sistema</p>
                </div>

                {/* Administrador */}
                <div className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-semibold">Administrador</h4>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Crear propuestas</span>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Editar propuestas</span>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Eliminar propuestas</span>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Ver clientes</span>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Generar reportes</span>
                      <Switch defaultChecked />
                    </div>
                  </div>
                </div>

                {/* Usuario Estándar */}
                <div className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-semibold">Usuario Estándar</h4>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Crear propuestas</span>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Editar propuestas</span>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Eliminar propuestas</span>
                      <Switch />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Ver clientes</span>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Generar reportes</span>
                      <Switch />
                    </div>
                  </div>
                </div>

                {/* Solo Lectura */}
                <div className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-semibold">Solo Lectura</h4>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Crear propuestas</span>
                      <Switch />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Editar propuestas</span>
                      <Switch />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Eliminar propuestas</span>
                      <Switch />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Ver clientes</span>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Generar reportes</span>
                      <Switch defaultChecked />
                    </div>
                  </div>
                </div>

                <Button onClick={handleSaveSettings} className="w-full bg-blue-600 hover:bg-blue-700">
                  <Save className="w-4 h-4 mr-2" />
                  Guardar Configuración de Permisos
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}