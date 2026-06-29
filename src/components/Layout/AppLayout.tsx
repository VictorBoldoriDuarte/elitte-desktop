import { Outlet, useLocation } from 'react-router-dom';
import AppSidebar from './AppSidebar';
import TourEngine from '../Tour/TourEngine';
import HelpSearch from '../HelpSearch/HelpSearch';
import TitleBar from '../TitleBar/TitleBar';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';
import fundo from '../../assets/fundo.png';

export default function AppLayout() {
  const { pathname } = useLocation();
  useKeyboardShortcuts();

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#111111]">
      <TitleBar />
      <div className="flex flex-1 overflow-hidden">
        <AppSidebar />
        <main
          className="flex-1 overflow-y-auto min-w-0"
          style={{
            backgroundImage: `url(${fundo})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundAttachment: 'fixed',
          }}
        >
          <div
            key={pathname}
            className="page-enter min-h-full"
            style={{ background: 'rgba(13,13,13,0.82)' }}
          >
            <Outlet />
          </div>
        </main>
      </div>

      <TourEngine />
      <HelpSearch />
    </div>
  );
}
