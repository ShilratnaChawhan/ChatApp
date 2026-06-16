using API.Common;
using API.DTOs;
using API.Extension;
using API.Models;
using API.Services;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;

namespace API.Endpoint;

public static class AccountEndpoint
{
    public static RouteGroupBuilder MapAccountEndpoint(this WebApplication app)
    {
        var group = app.MapGroup("/api/account").WithTags("account");

        group.MapPost("/register", async (HttpContext context, UserManager<AppUser> userManager,
        [FromForm] RegisterRequestDto registerRequest) =>
        {
            var userFromDb = await userManager.FindByEmailAsync(registerRequest.email);
            if (userFromDb is not null)
            {
                return Results.BadRequest(Response<string>.Failure("User is already exist."));
            }

            //if (registerRequest.profileImage is null)
            //{
            //    return Results.BadRequest(Response<string>.Failure("Profile Image is required."));
            //}


            //var picture = await FileUpload.Upload(registerRequest.profileImage);

            //picture = $"{context.Request.Scheme}://{context.Request.Host}/uploads/{picture}";

            var user = new AppUser
            {
                Email = registerRequest.email,
                FullName = registerRequest.fullName,
                UserName = registerRequest.username,
                ProfileImage = registerRequest.profileImage
            };

            var result = await userManager.CreateAsync(user, registerRequest.password);

            if (!result.Succeeded)
            {
                return Results.BadRequest(Response<string>.Failure(result.Errors.Select(x => x.Description).FirstOrDefault()!));
            }

            return Results.Ok(Response<string>.Success("", "User created successfully."));
        }).DisableAntiforgery();

        group.MapPost("/login", async (UserManager<AppUser> userManager, TokenServie tokenService
            ,LoginDto loginReq) =>
        {
            if (loginReq is null)
            {
                return Results.BadRequest(Response<string>.Failure("Invalid login details."));
            }

            var user = await userManager.FindByEmailAsync(loginReq.Email);

            if (user is null)
            {
                return Results.BadRequest(Response<string>.Failure("user details not found."));
            }


            var result = await userManager.CheckPasswordAsync(user!, loginReq.Password);


            if (!result)
            {
                return Results.BadRequest(Response<string>.Failure("Invalid password"));
            }

            var token = tokenService.generateToken(user.Id, user.UserName);

            return Results.Ok(Response<string>.Success(token, "login successfull"));

        });

        group.MapGet("/me", async (HttpContext context, UserManager<AppUser> userManager) =>
        {
            var currentLoggedinUserId = context.User.GetUserId();
            var currentLoggedInUser = await userManager.Users.SingleOrDefaultAsync(x => x.Id == currentLoggedinUserId.ToString());

            return Results.Ok(Response<AppUser>.Success(currentLoggedInUser, "user fetched successfull"));

        }).RequireAuthorization();

        return group;
    }
}
