import { Component, inject, Inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { VideoCall } from './services/video-call';
import { Auth } from './services/auth';
import { MatDialog } from '@angular/material/dialog';
import { VideoChat } from './components/video-chat/video-chat';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {

  protected readonly title = signal('Client');

  private signalRService = inject(VideoCall)
  private authService = inject(Auth)
  private dialog = inject(MatDialog)


  ngOnInit(): void {
    if (!this.authService.getAccessToken) return;
    this.signalRService.startConnection();
    this.startOfferReceive();
  }

  startOfferReceive() {
    this.signalRService.offerReceive.subscribe(async (data) => {
      if (data) {
        let audio = new Audio('assets/notification.mp3');
        audio.play();
        this.dialog.open(VideoChat, {
          width: "400px",
          height: "600px",
          disableClose: false
        });
        this.signalRService.remoteUserId = data.senderId;
        this.signalRService.incommingCall = true;
      }
    })
  }
}
