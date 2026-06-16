import { Component, inject, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { Auth } from '../../services/auth';
import { Router } from '@angular/router';
import { ChatService } from '../../services/chat';
import { User } from '../../models/User';
import { TypingIndicator } from '../typing-indicator/typing-indicator';
import { TitleCasePipe } from '@angular/common';

@Component({
  selector: 'app-chat-sidebar',
  imports: [MatIconModule, MatMenuModule, TitleCasePipe, TypingIndicator],
  templateUrl: './chat-sidebar.html',
  styleUrl: './chat-sidebar.css'
})
export class ChatSidebar implements OnInit {
  authService = inject(Auth);
  router = inject(Router);
  chatService = inject(ChatService);
  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
    localStorage.clear();
    sessionStorage.clear();
    this.chatService.disConnectConnection();
  }

  ngOnInit(): void {
    this.chatService.startConnection(this.authService.getAccessToken!)
  }

  openChatWindow(user: User) {
    this.chatService.currentOpenChat.set(user);
    this.chatService.loadMessages(1);
  }
}
