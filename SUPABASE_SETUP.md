# Guía de Configuración de Supabase - MenuDigital Pro

Esta guía te explica paso a paso cómo configurar Supabase para que tu sistema de menús digitales funcione en producción.

---

## 📋 Paso 1: Crear cuenta y proyecto en Supabase

1. Andá a https://supabase.com y creá una cuenta (gratis)
2. Click en "New Project"
3. Elegí:
   - **Organization**: Tu organización (o personal)
   - **Project name**: `menu-digital-pro` (o el que quieras)
   - **Database password**: Creá una segura y guardala
   - **Region**: Elegí la más cercana a tus usuarios (ej: `South America (São Paulo)`)
4. Click en "Create new project"
5. Esperá ~2 minutos a que se cree

---

## 📋 Paso 2: Obtener las credenciales

1. En tu proyecto de Supabase, andá al menú lateral
2. Click en **Project Settings** (al final, icono de engranaje)
3. Andá a la pestaña **API**
4. Copiá estos dos valores:
   - **URL**: `https://tu-proyecto.supabase.co`
   - **anon public**: `eyJhbGciOiJIUzI1NiIs...` (es larga)

---

## 📋 Paso 3: Configurar el proyecto

1. En la carpeta de tu proyecto, renombrá el archivo `.env.example` a `.env`:
   ```bash
   mv .env.example .env
   ```

2. Editá el archivo `.env` y pegá tus credenciales:
   ```env
   VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...
   ```

---

## 📋 Paso 4: Crear las tablas en Supabase

1. En Supabase, andá al menú lateral > **SQL Editor**
2. Click en **New query**
3. Copiá TODO el contenido del archivo `supabase/schema.sql` (de este proyecto)
4. Pegalo en el editor
5. Click en **Run** (botón verde arriba a la derecha)

✅ Esto crea:
- Las 4 tablas (restaurants, categories, products, user_restaurants)
- Los índices para performance
- Las políticas de seguridad (RLS)
- Los triggers para updated_at

---

## 📋 Paso 5: Configurar autenticación

1. En Supabase, andá a **Authentication** (menú lateral)
2. Andá a **Providers**
3. Asegurate de que **Email** esté habilitado
4. (Opcional) Configurá **Confirm email** si querés que los usuarios confirmen su email

---

## 📋 Paso 6: Crear el primer usuario (Admin)

1. En Supabase, andá a **Authentication** > **Users**
2. Click en **Add user** > **Create new user**
3. Completá:
   - **Email**: `tu-email@ejemplo.com`
   - **Password**: Una contraseña segura
   - **Auto-confirm**: ✅ (marcá esto para no tener que confirmar el email)
4. Click en **Create user**

**IMPORTANTE**: Copiá el **UUID** del usuario creado (es un código largo tipo `a1b2c3d4-...`)

---

## 📋 Paso 7: Crear el primer restaurante

1. En Supabase, andá a **Table Editor** (menú lateral)
2. Click en **restaurants**
3. Click en **Insert** > **Insert row**
4. Completá los campos:
   - **slug**: `mi-restaurante`
   - **name**: `Mi Restaurante`
   - **primary_color**: `#E63946` (o el color que quieras)
   - **whatsapp_number**: `5491123456789` (tu número con código de país)
   - **is_active**: ✅ `true`
5. Click en **Save**

**IMPORTANTE**: Copiá el **UUID** del restaurante creado

---

## 📋 Paso 8: Vincular usuario con restaurante

1. En Supabase, andá a **Table Editor** > **user_restaurants**
2. Click en **Insert** > **Insert row**
3. Completá:
   - **user_id**: Pegá el UUID del usuario (paso 6)
   - **restaurant_id**: Pegá el UUID del restaurante (paso 7)
   - **role**: `restaurant_owner` (o `system_admin` si es admin)
4. Click en **Save**

---

## 📋 Paso 9: Probar el login

1. Ejecutá el proyecto localmente:
   ```bash
   npm run dev
   ```

2. Andá a http://localhost:5173/login

3. Probá iniciar sesión con:
   - **Email**: El que creaste en el paso 6
   - **Password**: La que pusiste

4. Si ves el panel de administración, ¡todo funciona! 🎉

---

## 📋 Paso 10: Crear categorías y productos

Desde el panel de administración podés:
1. Crear categorías (Pizzas, Bebidas, etc.)
2. Crear productos en cada categoría
3. Ver el menú público
4. Descargar el QR

---

## 🔐 Seguridad importante

### Row Level Security (RLS)

El sistema ya tiene configuradas las políticas de seguridad:

- **Menú público**: Cualquiera puede ver restaurantes activos, categorías y productos disponibles
- **Panel admin**: Solo usuarios autenticados pueden ver/modificar sus datos
- **Dueños**: Solo pueden ver/modificar su propio restaurante
- **Admins**: Pueden ver/modificar todo

### No compartas estas claves:

- ❌ `service_role_key`: Esta clave tiene acceso total a la base de datos
- ✅ `anon_key`: Esta es la única que va en el frontend

---

## 🚀 Deploy a producción

Cuando hagas deploy (Vercel, Netlify, etc.), configurá las variables de entorno:

| Variable | Valor |
|----------|-------|
| `VITE_SUPABASE_URL` | https://tu-proyecto.supabase.co |
| `VITE_SUPABASE_ANON_KEY` | tu-anon-key |

---

## 🐛 Solución de problemas

### "Usuario no encontrado" al hacer login
- Verificá que el usuario exista en Authentication > Users
- Verificá que la contraseña sea correcta

### "No hay restaurante asignado"
- Verificá que exista la relación en la tabla user_restaurants
- Verificá que el UUID del usuario y del restaurante sean correctos

### No se ven los productos en el menú público
- Verificá que los productos tengan `is_available = true`
- Verificá que el restaurante tenga `is_active = true`

### Error de CORS
- En Supabase, andá a Authentication > URL Configuration
- Agregá tu dominio en "Redirect URLs" (ej: `https://tusitio.com/**`)

---

## 📚 Recursos útiles

- [Documentación de Supabase](https://supabase.com/docs)
- [Autenticación en Supabase](https://supabase.com/docs/guides/auth)
- [Políticas RLS](https://supabase.com/docs/guides/auth/row-level-security)

---

## ✅ Checklist final

- [ ] Proyecto creado en Supabase
- [ ] Credenciales copiadas al archivo `.env`
- [ ] Tablas creadas con el SQL
- [ ] Usuario creado en Authentication
- [ ] Restaurante creado en Table Editor
- [ ] Relación user_restaurants creada
- [ ] Login funcionando localmente
- [ ] Variables de entorno configuradas en producción

¡Listo! Tu sistema de menús digitales está conectado a Supabase. 🎉
