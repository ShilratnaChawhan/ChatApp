import { inject, Injectable, signal } from '@angular/core';
import { Auth } from './auth';
import { User } from '../models/User';
import { HubConnection, HubConnectionBuilder, HubConnectionState } from '@microsoft/signalr';
import { Message } from '../models/message';

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private authService = inject(Auth);
  private hubUrl = 'https://localhost:5083/hubs/chat';

  onlineUsers = signal<User[]>([]);
  currentOpenChat = signal<User | null>(null);
  chatMessages = signal<Message[]>([]);
  isLoading = signal<boolean>(true);

  autoScrollEnabled = signal<boolean>(true);

  constructor(){}

  private hubConnection?: HubConnection;

  startConnection(token: string, senderId?: string) {
    if (this.hubConnection?.state === HubConnectionState.Connected)
      return;

    if (this.hubConnection) {
      this.hubConnection.off('ReceiveNewMessage');
      this.hubConnection.off('ReceiveMessageList');
      this.hubConnection.off('OnlineUsers');
      this.hubConnection.off('NotifyTypingToUser');
      this.hubConnection.off('Notify');
    }

    this.hubConnection = new HubConnectionBuilder()
      .withUrl(`${this.hubUrl}?senderId=${senderId || ''}`, {
        accessTokenFactory: () => token,
      }).withAutomaticReconnect().build();

    this.hubConnection.start()
      .then(() => {
        console.log('connection started')
      }).catch((error) => {
        console.log('connection or login error', error)
      });


    this.hubConnection!.on('Notify', (user: User) => {
      Notification.requestPermission().then((result) => {
        if (result === 'granted') {
          new Notification('Active now ', {
            body: user.fullName + ' is online now',
            icon: user.profileImage
          })
        }
      })
    });

    this.hubConnection!.on('OnlineUsers', (user: User[]) => {
      console.log(user);
      this.onlineUsers.update(() =>
        user.filter((user) => user.userName !== this.authService.currentLoggedUser!.userName)
      )
    });


    this.hubConnection!.on('NotifyTypingToUser', (senderUserName) => {
      this.onlineUsers.update((users) =>
        users.map((user) => {
          if (user.userName === senderUserName) {
            user.isOnline = true;
          }
          return user;
        })
      );

      setTimeout(() => {
        this.onlineUsers.update((users) =>
          users.map((user) => {
            if (user.userName === senderUserName) {
              user.isTyping = false;
            }
            return user;
          })
        );
      }, 2000);
    });

    this.hubConnection!.on('ReceiveMessageList', (message) => {
      this.isLoading.update(() => true)
      this.chatMessages.update(message => [...message, ...message])
      this.isLoading.update(() => false);
    })

    this.hubConnection!.on('ReceiveNewMessage', (message: Message) => {
      let audio = new Audio('assets/notification.mp3');
      audio.play();
      document.title = '(1) New Message';

      this.chatMessages.update((messages) => [...messages, message])
    })
  }

  disConnectConnection() {
    if (this.hubConnection?.state == HubConnectionState.Connected) {
      this.hubConnection.stop().catch(error => console.log(error));
    }
  }

  sendMessage(message: string) {
    this.chatMessages.update((messages) => [
      ...messages,
      {
        content: message,
        senderId: this.authService.currentLoggedUser!.id,
        receiverId: this.currentOpenChat()?.id!,
        createdDate: new Date().toString(),
        isRead: false,
        id: 0
      }
    ])
    console.log(this.currentOpenChat(),"fefeff");
    this.hubConnection?.invoke("SendMessage", {
      receiverId: this.currentOpenChat()?.id!,
      content: message
    }).then((id) => {
      console.log("message send to", this.currentOpenChat()?.id!)
    }).catch((error) => {
      console.log("error: ", error)
    })
  }

  status(userName: string): string {
    const currentChatUser = this.currentOpenChat();
    if (!currentChatUser) {
      return 'offline';
    };

    const onlineUser = this.onlineUsers().find((user) =>
      user.userName === userName
    );

    return onlineUser?.isTyping ? 'Typing...' : this.isUserOnline();
  }


  isUserOnline() {
    let onlineUser = this.onlineUsers().find(
      user => user.userName === this.currentOpenChat()?.userName);

    return onlineUser?.isOnline ? 'online' : this.currentOpenChat()!.userName;
  }


  loadMessages(pageNumber: number) {
    this.isLoading.update(() => true)
    this.hubConnection?.invoke("LoadMessages", this.currentOpenChat()?.id, pageNumber)
      .then()
      .catch()
      .finally(() => {
        this.isLoading.update(() => false);
      })
  }

  notifyTyping() {
    this.hubConnection?.invoke("NotifyTyping", this.currentOpenChat()?.userName)
      .then((x) => console.log('notifying...'))
      .catch((err) => console.log('notify error: ', err));
  }
}
