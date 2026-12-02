import React, { useCallback, useState } from 'react';
import { DeviceEventEmitter, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { notificationsService } from '../services/notifications';

interface Props { onPress: () => void; }

/** Renderizado exclusivamente no header da tab Home. */
const HomeNotificationsBell: React.FC<Props> = ({ onPress }) => {
  const [unread, setUnread] = useState(0);
  useFocusEffect(useCallback(() => {
    let active = true;
    const refresh = () => notificationsService.unreadCount()
      .then(count => { if (active) setUnread(count); })
      .catch(() => { /* Preserva o último contador até a próxima consulta. */ });
    refresh();
    const poll = setInterval(refresh, 15000);
    const subscription = DeviceEventEmitter.addListener('agromart:notificacoes-atualizadas', refresh);
    return () => { active = false; clearInterval(poll); subscription.remove(); };
  }, []));

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={`Notificações, ${unread} não lidas`}
      onPress={onPress}
      style={{ marginRight: 16, paddingHorizontal: 9, paddingVertical: 8 }}
    >
      <Ionicons name="notifications-outline" size={26} color="#27845a" />
      {unread > 0 && (
        <View style={{ position: 'absolute', right: 0, top: 0, minWidth: 20,
          height: 20, borderRadius: 10, paddingHorizontal: 3,
          backgroundColor: '#d52c36', alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontWeight: 'bold', fontSize: 10, color: '#fff' }}>
            {unread > 99 ? '99+' : String(unread)}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

export default HomeNotificationsBell;
