// Test des imports avec la nouvelle arborescence
// Ce fichier sert à vérifier que tous les imports sont corrects

// Composants principaux
import Landing from '../../Landing/Landing';
import AuthForm from '../../components/Auth/AuthForm/AuthForm';
import DashboardComplete from '../../components/User/Dashboard/DashboardComplete';
import CanvasWithHooks from '../../components/User/Canevas/CanvasWithHooks';
import Hosting from '../../components/User/Hosting/Hosting';
import Admin from '../../components/Admin/AdminPage/Admin';
import Settings from '../../components/User/settings/settings';
import HistoryWithHooks from '../../components/User/History/HistoryWithHooks';

console.log('✅ Tous les imports sont corrects avec la nouvelle arborescence');

export {
  Landing,
  AuthForm,
  DashboardComplete,
  CanvasWithHooks,
  Hosting,
  Admin,
  Settings,
  HistoryWithHooks
};
