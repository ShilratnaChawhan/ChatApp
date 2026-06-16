import { Component, ElementRef, inject, ViewChild } from '@angular/core';
import { ChatService } from '../../services/chat';
import { TitleCasePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { VideoCall } from '../../services/video-call';
import { MatDialog } from '@angular/material/dialog';
import { VideoChat } from '../video-chat/video-chat';
import { ChatBox } from '../chat-box/chat-box';

@Component({
  selector: 'app-chat-window',
  imports: [TitleCasePipe, MatIconModule, FormsModule,ChatBox],
  templateUrl: './chat-window.html',
  styleUrl: './chat-window.css'
})
export class ChatWindow {
  @ViewChild('chatBox')
  chatContainer?: ElementRef;

  dialog = inject(MatDialog);

  chatService = inject(ChatService);
  signalRService = inject(VideoCall);
  message: string = '';

  sendMessage() {
    if (!this.message) return;
    this.chatService.sendMessage(this.message);
    this.message = '';
    this.scrollToBottom();
  }

  private scrollToBottom() {
    if (this.chatContainer) {
      this.chatContainer.nativeElement.scrollTop =
        this.chatContainer.nativeElement.scrollHeight;
    }
  }

  displayDialog(receiverId: string) {
    this.signalRService.remoteUserId = receiverId;
    this.dialog.open(VideoChat, {
      width: "400px",
      height: "600px",
      disableClose: true,
      autoFocus: false
    })
  }

}
