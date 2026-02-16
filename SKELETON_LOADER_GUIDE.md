# Guide Skeleton Loader

## Utilisation

```jsx
import SkeletonLoader from '@/components/common/SkeletonLoader';

// Dashboard
<SkeletonLoader type="dashboard" message="Chargement..." />

// Canvas
<SkeletonLoader type="canvas" message="Chargement du canvas..." />

// Admin
<SkeletonLoader type="admin" message="Chargement admin..." />

// Simple
<SkeletonLoader type="simple" message="Chargement..." />
```

## Props

- `type`: 'dashboard' | 'canvas' | 'admin' | 'simple'
- `message`: string
- `fullScreen`: boolean (défaut: true)

## Fichiers modifiés

✅ PageLoader.jsx (Dashboard)
✅ Loader.jsx (Admin)
✅ LoadingSpinner.jsx (Router)
✅ Canevas.jsx

## Avantages

- Animation fluide type Facebook/LinkedIn
- Affiche la structure de la page
- Performances optimales
- Responsive
