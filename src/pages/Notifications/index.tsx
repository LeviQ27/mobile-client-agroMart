
import React, { useCallback, useState } from 'react';
import { DeviceEventEmitter, ScrollView, Alert, TouchableOpacity, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import NotificationCard from '../../components/NotificationCard';
import BackHeader from '../../components/BackHeader';
import { Container, NotificationsContainer, NoNotificationText, Spacing } from './styles';
import { notificationsService, NotificationItem } from '../../services/notifications';

const Notifications: React.FC=()=>{
 const [items,setItems]=useState<NotificationItem[]>([]);
 const load=useCallback(async()=>{try{setItems(await notificationsService.list());}catch(_){console.warn('Falha ao buscar notificações', _); Alert.alert('Erro ao carregar notificações', (_ as any)?.response?.data?.error?.message || (_ as any)?.message || 'Confira a conexão com o Strapi e faça login novamente.');}},[]);
 useFocusEffect(useCallback(()=>{
  load();
  const poll = setInterval(load, 15000);
  return () => clearInterval(poll);
 },[load]));
 const open=async(item:NotificationItem)=>{
  if(item.read) return;
  try{await notificationsService.markRead(item.id);setItems(old=>old.map(n=>n.id===item.id?{...n,read:true}:n));DeviceEventEmitter.emit('agromart:notificacoes-atualizadas');}
  catch(_){Alert.alert('Ops','Não foi possível marcar a notificação como lida');}
 };
 const markAll=async()=>{try{await notificationsService.markAllRead();setItems(old=>old.map(n=>({...n,read:true})));DeviceEventEmitter.emit('agromart:notificacoes-atualizadas');}catch(_){Alert.alert('Ops','Não foi possível marcar todas como lidas no servidor.');}};
 return <Container><BackHeader text="Notificações" /><Spacing />
  <ScrollView><NotificationsContainer>
   {items.some(n=>!n.read)&&<TouchableOpacity onPress={markAll} style={{alignSelf:'flex-end',padding:12}}><Text style={{color:'#247c51',fontWeight:'bold'}}>Marcar todas como lidas</Text></TouchableOpacity>}
   {items.length>0?items.map(n=><TouchableOpacity key={n.id} onPress={()=>open(n)} style={{opacity:n.read?.7:1,marginBottom:4}}>
     <View style={{flexDirection:'row',alignItems:'center'}}>{!n.read&&<View style={{width:8,height:8,borderRadius:4,backgroundColor:'#d52c36',marginRight:6}}/>}<Text style={{fontSize:11,color:'#666'}}>{new Date(n.createdAt).toLocaleDateString('pt-BR')}</Text></View>
     <NotificationCard title={n.title} text={n.body_text} />
    </TouchableOpacity>):<NoNotificationText>Não há notificações para serem exibidas!</NoNotificationText>}
  </NotificationsContainer></ScrollView></Container>;
};
export default Notifications;
