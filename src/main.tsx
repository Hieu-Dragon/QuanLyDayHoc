import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { AuthWrapper } from './components/Auth.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthWrapper>
      {(user) => <App user={user} />}
    </AuthWrapper>
  </StrictMode>,
);
