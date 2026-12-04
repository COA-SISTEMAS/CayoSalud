# CayoSalud

Sistema web de gestión de enfermería e inventario médico para Agroindustrias Cayo Blanco.

## Accesos

La aplicación utiliza dos perfiles sencillos:

- **Enfermería:** registra colaboradores, atenciones, accidentes, referencias e inventario.
- **Recursos Humanos:** consulta los registros y revisa reportes, sin permisos para modificar información.

El inicio de sesión utiliza Supabase Auth. Los perfiles se asignan desde la base de datos y no existe registro público de cuentas.

## Conexión

- Frontend: React + Vite.
- Base de datos y autenticación: Supabase.
- Proyecto: `fhdqumkmlfjnuiwuohea`.
- La aplicación usa una clave pública *publishable* en el navegador; nunca debe usarse una clave `service_role` en el frontend.
- Las tablas tienen Row Level Security (RLS). Los permisos se validan en la base de datos, no solo en la interfaz.

## Habilitar usuarios

1. En Supabase, abre **Authentication → Users** y crea una cuenta para Enfermería y otra para Recursos Humanos. Mantén deshabilitado el registro público.
2. Copia el UUID de cada usuario creado.
3. En **SQL Editor**, asigna los perfiles reemplazando los UUID y nombres:

```sql
insert into public.app_profiles (user_id, display_name, role)
values
  ('UUID-DE-ENFERMERIA', 'Enfermería', 'nurse'),
  ('UUID-DE-RRHH', 'Recursos Humanos', 'hr');
```

Roles permitidos: `nurse` y `hr`. Los usuarios sin perfil activo no pueden consultar los registros.

## Ejecutar localmente

Requiere Node.js 20 o superior.

```bash
npm install
npm run dev
```

Para compilar:

```bash
npm run build
npm run preview
```

## Publicación web

El proyecto está configurado para publicarse automáticamente en GitHub Pages desde la rama `main`. Dirección prevista: https://coa-sistemas.github.io/CayoSalud/.

## Estado de la aplicación

La interfaz ya inicia sesión con Supabase y consulta la base de datos. Incluye registro de colaboradores, atenciones, productos y lotes de inventario, además de vistas de consulta para Recursos Humanos. Los registros se guardan en Supabase. La aplicación inicia vacía hasta que se creen los usuarios autorizados y se incorporen los datos reales.

Las salidas de inventario, el flujo completo de accidentes y referencias, y los reportes exportables quedan para la siguiente iteración.

## Privacidad

El repositorio es público, pero no contiene datos reales de empleados ni expedientes clínicos. No subir archivos de empleados, contraseñas, tokens ni datos personales. La clave publishable no es una contraseña; el acceso a los datos se controla mediante autenticación y RLS.
