// Notification utility functions

export const addNotification = (type, title, message) => {
  const notifications = JSON.parse(localStorage.getItem('notifications')) || [];
  const newNotification = {
    id: Date.now(),
    type, // 'announcement', 'event', 'sports', 'achievement', 'result', 'complaint', 'leave', 'certificate'
    title,
    message,
    timestamp: new Date().toISOString(),
    read: false
  };
  
  notifications.unshift(newNotification);
  localStorage.setItem('notifications', JSON.stringify(notifications));
  
  return newNotification;
};

export const getNotifications = () => {
  return JSON.parse(localStorage.getItem('notifications')) || [];
};

export const getUnreadCount = () => {
  const notifications = getNotifications();
  return notifications.filter(n => !n.read).length;
};

export const markAsRead = (id) => {
  const notifications = getNotifications();
  const updated = notifications.map(n => 
    n.id === id ? { ...n, read: true } : n
  );
  localStorage.setItem('notifications', JSON.stringify(updated));
};

export const markAllAsRead = () => {
  const notifications = getNotifications();
  const updated = notifications.map(n => ({ ...n, read: true }));
  localStorage.setItem('notifications', JSON.stringify(updated));
};

export const deleteNotification = (id) => {
  const notifications = getNotifications();
  const updated = notifications.filter(n => n.id !== id);
  localStorage.setItem('notifications', JSON.stringify(updated));
};

export const clearAllNotifications = () => {
  localStorage.setItem('notifications', JSON.stringify([]));
};

// Get icon for notification type
export const getNotificationIcon = (type) => {
  const icons = {
    'announcement': '📢',
    'event': '📅',
    'sports': '🏆',
    'achievement': '🎓',
    'result': '📊',
    'complaint': '📝',
    'leave': '🏖️',
    'certificate': '📜',
    'exam': '📝',
    'homework': '📚',
    'fees': '💰'
  };
  return icons[type] || '🔔';
};

// Get color for notification type
export const getNotificationColor = (type) => {
  const colors = {
    'announcement': '#06385A',
    'event': '#17a2b8',
    'sports': '#28a745',
    'achievement': '#ffc107',
    'result': '#e83e8c',
    'complaint': '#dc3545',
    'leave': '#fd7e14',
    'certificate': '#6f42c1',
    'exam': '#20c997',
    'homework': '#6610f2',
    'fees': '#28a745'
  };
  return colors[type] || '#6c757d';
};
