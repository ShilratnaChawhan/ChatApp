import { AfterViewInit, Component, ElementRef, inject, ViewChild, viewChild } from '@angular/core';
import { ChatService } from '../../services/chat';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { Auth } from '../../services/auth';
import { DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-chat-box',
  imports: [MatProgressSpinner, DatePipe, MatIconModule],
  templateUrl: './chat-box.html',
  styleUrl: './chat-box.css'
})
export class ChatBox implements AfterViewInit {

  @ViewChild('chatBox', { read: ElementRef })
  public chatbox?: ElementRef;
  chatService = inject(ChatService);
  authService = inject(Auth);
  private pageNumber = 2;


  loadMoreMessage() {
    this.pageNumber++;
    this.chatService.loadMessages(this.pageNumber);
    this.scrollToTop();
  }


  ngAfterViewInit(): void {
    if (this.chatService.autoScrollEnabled()) {
      this.scrollToBottom();
    }
  }

  scrollToBottom() {
    this.chatService.autoScrollEnabled.set(true);
    this.chatbox!.nativeElement.scrollTo({
      top: this.chatbox!.nativeElement.scrollHeight,
      behavior: 'smooth'
    })
  }


  scrollToTop() {
    this.chatService.autoScrollEnabled.set(false);
    this.chatbox!.nativeElement.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }
}
