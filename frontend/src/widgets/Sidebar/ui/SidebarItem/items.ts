import { OverridableComponent } from '@mui/material/OverridableComponent';
import { SvgIconTypeMap } from '@mui/material';
import AccountBoxIcon from '@mui/icons-material/AccountBox';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import PaymentsIcon from '@mui/icons-material/Payments';
import SupportIcon from '@mui/icons-material/Support';
import PhoneForwardedIcon from '@mui/icons-material/PhoneForwarded';
import TelegramIcon from '@mui/icons-material/Telegram';
import AnalyticsIcon from '@mui/icons-material/Analytics';

import { RoutePath } from '@/shared/const/router';

export type SidebarItemType = {
  path: string;
  text: string;
  Icon: OverridableComponent<SvgIconTypeMap>;
};

export const SidebarItemsList: Array<SidebarItemType> = [
  {
    path: RoutePath.main,
    text: 'Входящие',
    Icon: AttachMoneyIcon,
  },
  {
    path: RoutePath.accountManagers,
    text: 'Аккаунты',
    Icon: PaymentsIcon,
  },
  {
    path: RoutePath.customerCare,
    text: 'Customer Care',
    Icon: SupportIcon,
  },
  {
    path: RoutePath.outbound,
    text: 'Исходящие',
    Icon: PhoneForwardedIcon,
  },
  {
    path: RoutePath.telegramChats,
    text: 'Рабочие чаты',
    Icon: TelegramIcon,
  },
  {
    path: RoutePath.profile,
    text: 'Профиль',
    Icon: AccountBoxIcon,
  },
  {
    path: RoutePath.statusAnalytics,
    text: 'Аналитика статусов',
    Icon: AnalyticsIcon,
  },
];
