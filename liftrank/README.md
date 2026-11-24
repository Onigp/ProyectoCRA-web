# Klisanlift

Aplicación demo para cerrar el ciclo semanal de coaching: planificar, publicar, entrenar, revisar y ajustar. El nombre de la carpeta y la clave interna de almacenamiento siguen como `liftrank` para conservar los datos locales existentes.

## Stack y decisiones

- HTML semántico, CSS propio y JavaScript ES modules, sin runtime ni dependencias de terceros.
- `jsconfig.json` activa `strict` y `checkJs`; los modelos compartidos viven en `src/types/models.d.ts` y se referencian desde JavaScript con JSDoc.
- Persistencia reemplazable: `src/data/repository.js` encapsula `localStorage`; `src/store/store.js` concentra acciones y actualizaciones.
- Se mantiene una app estática porque el proyecto anfitrión ya es estático y no tiene proceso de build. Para crecer a React/Vite se pueden conservar los modelos, utilidades y store, y sustituir la capa de presentación.

## Ejecutar

Abre `index.html` con un servidor estático local (por ejemplo, Live Server en VS Code). Los módulos ES necesitan un origen HTTP; no se recomienda abrir el archivo directamente con `file://`.

No hay pasarela de pago ni backend: los datos demo viven en el navegador de cada dispositivo. “Restablecer demo” reemplaza los cambios locales por los datos ilustrativos iniciales.

## Estructura

```text
liftrank/
├── index.html
├── css/app.css
├── src/
│   ├── app.js
│   ├── data/                 # fixtures y repositorio local
│   ├── store/                # acciones de dominio y estado
│   ├── utils/                # métricas puras (e1RM, volumen, rangos)
│   ├── domain/               # reglas del roster
│   ├── components/           # coach, atleta, planner y cobros
│   └── types/models.d.ts     # contratos de dominio
└── jsconfig.json
```

## Dónde cambiar cosas

- **Campos y reglas de dominio:** `src/types/models.d.ts`; las acciones y transiciones, `src/store/store.js`.
- **Datos ilustrativos y plantillas multi-week:** `src/data/mockData.js`.
- **Fórmula e1RM, volumen y rangos:** `src/utils/strengthMetrics.js`. Son estimaciones de entrenamiento, no evaluación médica ni ranking oficial.
- **Vistas por módulo:** `src/components/coachDesk.js`, `src/components/programs/weeklyPlanner.js`, `src/components/athlete/`, `src/components/billing/`.
- **Persistencia:** sustituye `src/data/repository.js` por un adaptador de API/DB; la interfaz del store conserva las acciones.
- **Paleta, tipografía y responsive:** variables al inicio de `css/app.css`; estilos por módulo al final.

El selector deja preparado el espacio para añadir un catálogo de idiomas; por ahora, la interfaz disponible es español.
