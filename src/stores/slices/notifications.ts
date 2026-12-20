import type { StateCreator } from "zustand";

export interface Notification {
  id: string;
  title: string;
  message: string;
  app: string;
  icon: string;
  timestamp: number;
  read: boolean;
}

export interface NotificationsSlice {
  notifications: Notification[];
  doNotDisturb: boolean;
  pushNotification: (n: Omit<Notification, "id" | "timestamp" | "read">) => void;
  markAsRead: (id: string) => void;
  dismissNotification: (id: string) => void;
  clearAllNotifications: () => void;
  toggleDND: () => void;
}

export const createNotificationsSlice: StateCreator<NotificationsSlice> = (set) => ({
  notifications: [
    {
      id: "n1",
      title: "Welcome to Anas's macOS",
      message: "Explore Anas Mahfouz's projects, apps, and interactive tools.",
      app: "Finder",
      icon: "/img/icons/finder.png",
      timestamp: Date.now() - 1000 * 60 * 5,
      read: false
    },
    {
      id: "n2",
      title: "Featured Projects",
      message: "Toulon Fragrance & Adham Portfolio are live and ready to explore.",
      app: "Messages",
      icon: "/img/icons/messages.png",
      timestamp: Date.now() - 1000 * 60 * 30,
      read: false
    },
    {
      id: "n3",
      title: "Calendar",
      message: "Available for Full-Stack & Creative Dev collaborations.",
      app: "Calendar",
      icon: "/img/icons/calendar.png",
      timestamp: Date.now() - 1000 * 60 * 60,
      read: true
    }
  ],
  doNotDisturb: false,
  pushNotification: (n) =>
    set((state) => ({
      notifications: [
        {
          ...n,
          id: `n-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          timestamp: Date.now(),
          read: false
        },
        ...state.notifications
      ]
    })),
  markAsRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      )
    })),
  dismissNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id)
    })),
  clearAllNotifications: () => set(() => ({ notifications: [] })),
  toggleDND: () => set((state) => ({ doNotDisturb: !state.doNotDisturb }))
});
