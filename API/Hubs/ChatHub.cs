using API.Data;
using API.DTOs;
using API.Extension;
using API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using System.Collections.Concurrent;
using System.Reflection;

namespace API.Hubs
{
    [Authorize]
    public class ChatHub(UserManager<AppUser> userManager, AppDbContext context) : Hub
    {
        public static readonly ConcurrentDictionary<string, OnlineUserDto> onlineUsers = new();

        public override async Task OnConnectedAsync()
        {
            var httpContext = Context.GetHttpContext();
            var receiverId = httpContext?.Request.Query["senderId"].ToString();
            var username = Context.User!.Identity!.Name!;
            var currentUser = await userManager.FindByNameAsync(username);
            var connectionId = Context.ConnectionId;


            if (onlineUsers.ContainsKey(username))
            {
                onlineUsers[username].ConnectionId = connectionId;
            }
            else
            {
                var user = new OnlineUserDto
                {
                    ConnectionId = connectionId,
                    UserName = username,
                    ProfileImage = currentUser!.ProfileImage,
                    FullName = currentUser!.FullName
                };

                onlineUsers.TryAdd(username, user);

                await Clients.AllExcept(connectionId).SendAsync("Notify", currentUser);

            }

            if (!string.IsNullOrEmpty(receiverId))
            {
                await LoadMessages(receiverId);
            }

            await Clients.All.SendAsync("OnlineUsers", await GetAllUsers());
        }

        public async Task SendMessage(MessageRequestDto message)
        {
            var senderId = Context.User!.Identity!.Name;
            var recipientId = message.ReceiverId;

            var newMsg = new Message
            {
                Sender = await userManager.FindByNameAsync(senderId!),
                Receiver = await userManager.FindByIdAsync(recipientId!),
                IsRead = false,
                CreatedDate = DateTime.UtcNow,
                Content = message.Content
            };

            context.Message.Add(newMsg);
            await context.SaveChangesAsync();

            await Clients.User(recipientId!).SendAsync("ReceiveNewMessage",newMsg);
        }

        public async Task LoadMessages(string recipientId, int pageNumber = 1)
        {
            int pageSize = 10;
            var userName = Context.User!.Identity!.Name!;
            var currentUser = await userManager.FindByNameAsync(userName);

            if(currentUser is null)
            {
                return;
            }

            List<MessageResponseDto> messages = await context.Message.Where(
                x => x.ReceiverId == currentUser!.Id && x.SenderId == recipientId 
                || x.SenderId == currentUser!.Id
                && x.ReceiverId == recipientId).OrderByDescending(x=>x.CreatedDate)
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .OrderBy(x=>x.CreatedDate)
                .Select(x=> new MessageResponseDto
                {
                    Id = x.Id,
                    Content = x.Content,
                    CreatedDate = x.CreatedDate,
                    ReceiverId = x.ReceiverId,
                    SenderId = x.SenderId
                }).ToListAsync();

            foreach (var message in messages) { 
            
                var msg = await context.Message.FirstOrDefaultAsync(x=>x.Id == message.Id);

                if (msg is not null && msg.ReceiverId == currentUser!.Id) { 
                    
                    msg.IsRead = true;

                    await context.SaveChangesAsync();
                }
            }

            await Clients.User(currentUser.Id).SendAsync("ReceiverMessageList",messages);
        }


        public async Task NotifyTyping(string recipientUserName)
        {
            var senderUserName = Context.User!.Identity!.Name;

            if (senderUserName is null)
            {
                return;
            }

            var connectionId = onlineUsers.Values.FirstOrDefault(x=>x.UserName == recipientUserName)?.ConnectionId;

            if(connectionId is not null)
            {
                await Clients.Client(connectionId).SendAsync("NotifyTypingtoUser", senderUserName);
            }
        }


        public override async Task OnDisconnectedAsync(Exception? exception)
        {
            var senderUserName = Context.User?.Identity?.Name;

            onlineUsers.TryRemove(senderUserName!, out _);
            await Clients.All.SendAsync("OnlineUsers", await GetAllUsers());
        }

        private async Task<IEnumerable<OnlineUserDto>> GetAllUsers()
        {
            var userName = Context.User!.GetUserName();

            var onlineUsersSet = new HashSet<string>(onlineUsers.Keys);

            var users = await userManager.Users.Select(u => new OnlineUserDto
            {
                Id = u.Id,
                UserName = u.UserName,
                FullName = u.FullName,
                ProfileImage = u.ProfileImage,
                IsOnline = onlineUsersSet.Contains(u.UserName!),
                UnreadCount = context.Message.Count(x => x.ReceiverId ==
                userName && x.SenderId == u.Id && !x.IsRead)

            }).OrderByDescending(u=>u.IsOnline).ToListAsync();

            return users;
        }
    }
}
