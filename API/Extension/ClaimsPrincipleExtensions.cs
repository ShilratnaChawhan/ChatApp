using System.Security.Claims;

namespace API.Extension
{
    public static class ClaimsPrincipleExtensions
    {
        public static string GetUserName(this ClaimsPrincipal user)
        {
            var userName = user.FindFirstValue(ClaimTypes.Name) ?? throw new
                Exception("Cannot get username");

            return userName;
        }


        public static Guid GetUserId(this ClaimsPrincipal user)
        {
            var userId = user.FindFirstValue(ClaimTypes.NameIdentifier) ?? throw new
                Exception("Cannot get userId");

            return Guid.Parse(userId);
        }

    }
}
