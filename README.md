# CayoSalud

Sistema web de gestión de enfermería e inventario médico para Agroindustrias Cayo Blanco.

## Objetivo

Facilitar el registro desde dispositivos móviles y centralizar la información operativa de enfermería para su consulta y análisis autorizado por Recursos Humanos.

## Módulos previstos

- Inventario de medicamentos e insumos, con existencias independientes por lote y fecha de vencimiento.
- Entradas y salidas de inventario, con sugerencia FEFO (primero vence, primero sale) y selección manual alternativa.
- Registro de atenciones por colaborador.
- Control de medicamentos suministrados, vinculado a una atención o como salida independiente.
- Accidentes laborales.
- Curaciones y primeros auxilios.
- Referencias a hospitales o centros médicos.
- Base maestra de colaboradores con alta manual pendiente de validación.
- Reportes administrativos y estadísticas con permisos diferenciados.

## Tecnologías

- React
- Vite
- Lucide React
- Supabase (integración planificada; aún no configurada)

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

El proyecto está configurado para publicarse automáticamente en GitHub Pages desde la rama `main` mediante GitHub Actions. La dirección prevista es `https://coa-sistemas.github.io/CayoSalud/`. La primera publicación puede tardar unos minutos y depende de que GitHub Pages permita el despliegue del repositorio.

## Estado actual

**Prototipo visual inicial.** El panel contiene datos ficticios únicamente para mostrar la interfaz. Los movimientos se mantienen en el estado local del navegador y no se guardan en una base de datos. Los módulos de enfermería son la estructura funcional planificada y todavía no reciben datos reales.

## Seguridad y privacidad

Este repositorio está configurado actualmente como público. No subir aquí datos personales o clínicos reales, archivos de empleados, inventarios reales, credenciales, claves de Supabase ni archivos `.env`. Antes de conectar servicios, configurar autenticación, políticas de acceso y Row Level Security (RLS). La información clínica debe estar restringida a usuarios expresamente autorizados; los reportes de RR. HH. deben limitarse a la información administrativa necesaria.

Nunca incluir una clave `service_role` en el frontend.