import {
  AwardIcon,
  BookOpenIcon,
  CircleHelpIcon,
  DatabaseIcon,
  FlagIcon,
  GaugeIcon,
  FileTextIcon,
  LayoutDashboardIcon,
  LifeBuoyIcon,
  MegaphoneIcon,
  MailIcon,
  MessagesSquareIcon,
  ShieldCheckIcon,
  TimerResetIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react"

import type { Privilege } from "@/lib/auth/privileges"

export type NavigationItem = {
  title: string
  description: string
  href: string
  icon: LucideIcon
  privilege?: Privilege
}

export const NAVIGATION: { title: string | null; items: NavigationItem[] }[] = [
  {
    title: null,
    items: [
      { title: "Обзор", description: "Сводка по системе", href: "/admin", icon: LayoutDashboardIcon },
      {
        title: "Пользователи",
        description: "Поиск, объявления, отклики и журнал событий",
        href: "/admin/users",
        icon: UsersIcon,
        privilege: "USER_READ",
      },
      {
        title: "Модерация",
        description: "Новые объявления, ожидающие проверки",
        href: "/admin/moderation",
        icon: ShieldCheckIcon,
        privilege: "CONTENT_MODERATE",
      },
      {
        title: "Истории на проверке",
        description: "Модерация записей «Было / Стало»",
        href: "/admin/story-updates",
        icon: ShieldCheckIcon,
        privilege: "CONTENT_MODERATE",
      },
      {
        title: "Жалобы",
        description: "Жалобы пользователей на объявления, других пользователей и чаты",
        href: "/admin/complaints",
        icon: FlagIcon,
        privilege: "CONTENT_MODERATE",
      },
      {
        title: "Вопросы пользователей",
        description: "Вопросы администратору: взять в работу, ответить в чате, закрыть",
        href: "/admin/support",
        icon: MessagesSquareIcon,
        privilege: "SUPPORT_MANAGE",
      },
      {
        title: "Рассылки",
        description: "Рассылки по SMS, email и в приложении",
        href: "/admin/broadcasts",
        icon: MegaphoneIcon,
        privilege: "BROADCAST_MANAGE",
      },
      {
        title: "Справка",
        description: "Подсказки модератору: как работают заявки на дом и другие процессы",
        href: "/admin/help",
        icon: LifeBuoyIcon,
      },
      {
        title: "Объявления",
        description: "Все объявления: закрытие и удаление",
        href: "/admin/cases",
        icon: FileTextIcon,
      },
    ],
  },
  {
    title: "Справочники",
    items: [
      {
        title: "Типы помощи",
        description: "Создание, переименование и отключение",
        href: "/admin/need-types",
        icon: BookOpenIcon,
      },
      {
        title: "FAQ",
        description: "Частые вопросы на сайте: тексты ru/be, порядок и публикация",
        href: "/admin/faq",
        icon: CircleHelpIcon,
        privilege: "DICTIONARY_MANAGE",
      },
      {
        title: "Значки",
        description: "Достижения, условия выдачи и оформление",
        href: "/admin/badges",
        icon: AwardIcon,
        privilege: "SETTINGS_MANAGE",
      },
    ],
  },
  {
    title: "Система",
    items: [
      { title: "Кэш", description: "Записи Redis и их очистка", href: "/admin/cache", icon: DatabaseIcon },
      {
        title: "Шаблоны уведомлений",
        description: "Просмотр email и in-app шаблонов",
        href: "/admin/notification-templates",
        icon: MailIcon,
        privilege: "SETTINGS_MANAGE",
      },
      {
        title: "Лимиты",
        description: "Лимиты операций пользователей и баны при превышении",
        href: "/admin/limits",
        icon: GaugeIcon,
        privilege: "SETTINGS_MANAGE",
      },
      {
        title: "Этапы истории",
        description: "Настройка обязательных и финального этапов истории",
        href: "/admin/story-checkpoints",
        icon: BookOpenIcon,
        privilege: "SETTINGS_MANAGE",
      },
      {
        title: "Очки рейтинга",
        description: "Правила начисления очков за историю",
        href: "/admin/point-rules",
        icon: AwardIcon,
        privilege: "SETTINGS_MANAGE",
      },
      {
        title: "Фоновые задачи",
        description: "Запуск задач планировщика",
        href: "/admin/jobs",
        icon: TimerResetIcon,
        privilege: "SETTINGS_MANAGE",
      },
    ],
  },
]

/** Navigation without the items whose privilege the user lacks; groups left empty are dropped. */
export function getNavigation(privileges: Privilege[], badgeAccess = false) {
  return NAVIGATION.map((group) => ({
    ...group,
    items: group.items.filter((item) =>
      (item.href !== "/admin/badges" || badgeAccess) &&
      (!item.privilege || privileges.includes(item.privilege)),
    ),
  })).filter((group) => group.items.length > 0)
}

export function isActive(pathname: string | null, href: string) {
  if (!pathname) return false
  return href === "/admin" ? pathname === href : pathname.startsWith(href)
}
