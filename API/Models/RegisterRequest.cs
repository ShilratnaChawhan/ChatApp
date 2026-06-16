using Microsoft.AspNetCore.Mvc;

namespace API.Models
{
    public class RegisterRequestDto
    {
        public string fullName { get; set; }
        public string email { get; set; }
        public string password { get; set; }
        public string username { get; set; }
        public string? profileImage { get; set; }
    }
}
