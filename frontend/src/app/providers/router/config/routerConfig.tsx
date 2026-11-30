import { MainPage } from '@/pages/MainPage';
import { TelegramChatsPage } from '@/pages/TelegramChatsPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { LoginPage } from '@/pages/LoginPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { CustomerCarePage } from '@/pages/CustomerCarePage';
import { OutboundPage } from '@/pages/OutboundPage';
import { StatusAnalyticsPage } from '@/pages/StatusAnalyticsPage';
import { AppRoutes, RoutePath } from '@/shared/const/router';
import { AppRouteProps } from '@/shared/types/router';

export const routerConfig: Record<AppRoutes, AppRouteProps> = {
  [AppRoutes.MAIN]: {
    path: RoutePath.main,
    element: <MainPage />,
    authOnly: true,
  },
  [AppRoutes.ACCOUNT_MANAGERS]: {
    path: RoutePath.accountManagers,
    element: <MainPage />,
    authOnly: true,
  },
  [AppRoutes.TELEGRAM_CHATS]: {
    path: RoutePath.telegramChats,
    element: <TelegramChatsPage />,
    authOnly: true,
  },
  [AppRoutes.PROFILE]: {
    path: RoutePath.profile,
    element: <ProfilePage />,
    authOnly: true,
  },
  [AppRoutes.LOGIN]: {
    path: RoutePath.login,
    element: <LoginPage />,
  },
  [AppRoutes.NOT_FOUND]: {
    path: RoutePath.error,
    element: <NotFoundPage />,
  },
  [AppRoutes.CUSTOMER_CARE]: {
    path: RoutePath.customerCare,
    element: <CustomerCarePage />,
    authOnly: true,
  },
  [AppRoutes.OUTBOUND]: {
    path: RoutePath.outbound,
    element: <OutboundPage />,
    authOnly: true,
  },
  [AppRoutes.STATUS_ANALYTICS]: {
    path: RoutePath.statusAnalytics,
    element: <StatusAnalyticsPage />,
    authOnly: true,
  },
};
