# Ringlete Interactivo

Aplicación web interactiva desarrollada con React, TailwindCSS y Firebase.

## 🚀 Características

- Diseño fullscreen adaptativo
- Navegación interactiva basada en un ringlete animado
- Animaciones fluidas y transiciones suaves
- Integración con Firebase para formularios y analytics
- Diseño responsivo para todos los dispositivos

## 🛠️ Tecnologías

- React + Vite
- TypeScript
- TailwindCSS
- Firebase (Hosting, Analytics, Firestore)
- Framer Motion

## 📦 Instalación

> **Hosting storage rule:** Never put raw video/photos in `public/`. The production build (`dist/`) must stay under **50 MB** — enforced by `scripts/check-dist-size.js`. Large media belongs in Cloud Storage or an external CDN, not Firebase Hosting.

1. Clona el repositorio:
```bash
git clone https://github.com/juanorjuela/ringlete-interactivo.git
cd ringlete-interactivo
```

2. Instala las dependencias:
```bash
npm install
```

3. Crea un archivo `.env` en la raíz del proyecto y configura las variables de Firebase:
```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
VITE_FIREBASE_MEASUREMENT_ID=your-measurement-id
```

4. Inicia el servidor de desarrollo:
```bash
npm run dev
```

## 🌐 Despliegue

El proyecto está configurado para desplegarse automáticamente en Firebase Hosting.

1. Construye la aplicación:
```bash
npm run build
```

2. Despliega en Firebase:
```bash
firebase deploy
```

## 📝 Configuración de dominio personalizado

1. Agrega tu dominio en la consola de Firebase
2. Configura los registros DNS según las instrucciones de Firebase
3. Verifica la propiedad del dominio
4. Espera a que se propague el certificado SSL

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE.md](LICENSE.md) para más detalles.

## 📞 Contacto

Tu Nombre - [@tu_twitter](https://twitter.com/tu_twitter) - email@example.com

Link del proyecto: [https://github.com/juanorjuela/ringlete-interactivo](https://github.com/juanorjuela/ringlete-interactivo)

## Estructura del Proyecto

- `/src` - Código fuente de la aplicación
  - `/components` - Componentes React
  - `/config` - Configuración de Firebase
  - `/assets` - Recursos estáticos

---

## Flujo de trabajo con git (leer primero)

**Repo canónico:** https://github.com/juanorjuela/ringlete-interactivo
**Copia de trabajo en el Mac:** `~/Documents/GitHub/ringlete-interactivo` (rama `web2027`).
Ya no se trabaja en copias sueltas del disco externo: todo cambio pasa por git.

### Ramas
| Rama | Qué es |
|---|---|
| `main` | Lo que se publica. **Un push/merge a `main` despliega EN VIVO** (GitHub Action `firebase-hosting-merge.yml` → canal `live`). Solo con el OK de Juan. |
| `web2027` | Sitio 2026 completo (i18n en/es/de, QR Maker, Image Convertor, Ritmazoo, SEO). Base actual de desarrollo. |
| `archivo/web-2026-04` | Archivo del estado al 2026-04-30; incluye la página **Texturas Percutivas** (no está en `web2027`). Solo lectura/consulta. |

### Cómo trabajar
1. `git switch web2027 && git pull`
2. `git switch -c feature/lo-que-sea` (una rama por cambio)
3. Commits pequeños con mensaje claro; `git push -u origin feature/lo-que-sea`
4. Abrir un **Pull Request**; el workflow `firebase-hosting-pull-request.yml` publica una **URL de preview** de Firebase (canal temporal, no toca producción).
5. Revisar el preview. **Merge a `main` solo con el OK explícito de Juan** → ahí se despliega a producción.
6. Nunca `git push --force` sobre `main`/`web2027`.

### Correr, compilar, desplegar
```bash
npm ci            # o npm install
npm run dev       # desarrollo
npm run build     # sitemap + tsc + vite build + chequeo de tamaño -> dist/
npm run preview   # probar el build local
```
- Deploy normal: merge a `main` (GitHub Action). Deploy manual de emergencia: `firebase deploy --only hosting` (proyecto `ringlete-interactivo`), solo con OK de Juan.
- Producción: https://ringlete-interactivo.web.app (`ringlete.fun` apunta a este mismo sitio de Firebase Hosting; landing `/en`).
- No se versiona una regla de Cursor que haga deploy automático: nunca desplegar sin pedirlo.

### Secretos y archivos pesados
- `.env` real **no** va a git (ver `.env.example`, solo nombres de variables). La config web de Firebase en `src/config/firebase.ts` es pública por diseño; conviene restringir la API key por dominio en Google Cloud.
- Media cruda (`public/media_raw/`, videos MP4/MOV/HEIC) **no** va a git; vive en el disco externo.

### Backups
Backup completo previo a esta migración (incluye `.git`, `.env` y `dist`; **contiene secretos: no compartir ni subir**):
`/Volumes/RINGLETE/_Ringlete Interactivo/_BACKUP_WEB_2026-12-05/`
- `A__Cursor_Ringlete-Interactivo_web-prod-2026-07.zip` — copia que coincide con producción (build 2026-07-06, fuente 2026-07-27).
- `B_Cursor_Ringlete-Interactivo_web-2026-04.zip` — copia de abril 2026 (con Texturas Percutivas y media cruda).
