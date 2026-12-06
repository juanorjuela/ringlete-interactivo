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
