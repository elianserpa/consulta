# CONDOR MEDICAL

Rama de despliegue independiente `condor-medical` en el repositorio existente.
**No fusionar con `main`**, que aloja la página web profesional.

- `public/`: aplicación estática actual, versión v21; Netlify publica esta carpeta.
- El proyecto de Netlify debe usar la rama `condor-medical`.
- La configuración de Supabase se conserva; la base de datos clínica no forma parte del repositorio.
- Nunca guardar historias clínicas, respaldos clínicos, archivos de pacientes, llaves privadas ni credenciales en Git.
- Antes de subir una actualización, comprobar las búsquedas, el registro de catálogos y la conservación de los documentos de la consulta con datos ficticios.
