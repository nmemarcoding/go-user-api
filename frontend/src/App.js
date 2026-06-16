import { useEffect } from 'react';
import AppRoutes from './routes/AppRoutes';
import FullScreenLoader from './components/FullScreenLoader';
import ToastContainer from './components/feedback/ToastContainer';
import useAuthStore from './store/authStore';
import { getCurrentUser } from './services/auth';

function App() {
  const sessionStatus = useAuthStore((state) => state.sessionStatus);
  const bootstrapSession = useAuthStore((state) => state.bootstrapSession);

  useEffect(() => {
    bootstrapSession(getCurrentUser);
  }, [bootstrapSession]);

  if (sessionStatus === 'loading') {
    return <FullScreenLoader />;
  }

  return (
    <>
      <AppRoutes />
      <ToastContainer />
    </>
  );
}

export default App;
