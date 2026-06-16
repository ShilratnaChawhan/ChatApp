import { inject, Inject, Injectable } from '@angular/core';
import { Auth } from './auth';
import { HubConnection, HubConnectionBuilder } from '@microsoft/signalr';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class VideoCall {
  private authService = inject(Auth);
  private hubUrl = 'https://localhost:5083/hubs/video';
  public hubConnection?: HubConnection;
  public offerReceive = new BehaviorSubject<{ senderId: string, offer: RTCSessionDescriptionInit } | null>(null);
  public answerReceive = new BehaviorSubject<{ senderId: string, answer: RTCSessionDescriptionInit } | null>(null);
  public iceCandidateReceived = new BehaviorSubject<{ senderId: string, candidate: RTCIceCandidate } | null>(null);
  public incommingCall = false;
  public isCallActive = false;
  public remoteUserId = '';

  public peerConnection!:RTCPeerConnection;

  startConnection() {
    this.hubConnection = new HubConnectionBuilder()
      .withUrl(this.hubUrl, {
        accessTokenFactory: () => this.authService.getAccessToken!,
      }).withAutomaticReconnect().build();

    this.hubConnection.start()
      .then(() => {
        console.log('connection started')
      }).catch((error) => {
        console.log('signalRconnetion or login error', error)
      });

    this.hubConnection.on('ReceiverOffer', (senderId, offer) => {
      this.offerReceive.next({ senderId, offer: JSON.parse(offer) });
    })

    this.hubConnection.on('ReceiverAnswer', (senderId, answer) => {
      this.answerReceive.next({ senderId, answer: JSON.parse(answer) });
    })

    this.hubConnection.on('ReceiveIceCandidate', (senderId, candidate) => {
      this.iceCandidateReceived.next({ senderId, candidate: JSON.parse(candidate) });
    })
  }


  sendOffer(receiverId: string, offer: RTCSessionDescriptionInit) {
    this.hubConnection?.invoke('SendOffer', receiverId, JSON.stringify(offer));
  }

  sendAnswer(receiverId: string, answer: RTCSessionDescriptionInit) {
    this.hubConnection?.invoke('SendAnswer', receiverId, JSON.stringify(answer));
  }

  sendIceCandidate(receiverId: string, candidate: RTCIceCandidate) {
    this.hubConnection?.invoke('SendIceCandidate', receiverId, JSON.stringify(candidate));
  }

  sendEndCall(receiverId: string) {
    this.hubConnection?.invoke('EndCall', receiverId);
  }
}
