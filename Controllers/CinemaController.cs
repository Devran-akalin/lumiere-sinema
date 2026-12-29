using Microsoft.AspNetCore.Mvc;
using Lumiere.Models;

namespace Lumiere.Controllers;

[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public class CinemaController(Cinema cinema) : Controller
{
    string Owner()
    {
        if (Guid.TryParseExact(Request.Cookies["lm-visitor"], "N", out var id)) return id.ToString("N");
        var owner = Guid.NewGuid().ToString("N");
        Response.Cookies.Append("lm-visitor", owner, new CookieOptions
        {
            HttpOnly = true,
            SameSite = SameSiteMode.Lax,
            Secure = Request.IsHttps,
            MaxAge = TimeSpan.FromDays(90)
        });
        return owner;
    }
    public IActionResult Index()
    {
        Owner();
        return View(new { cinema.Movies, cinema.Seats, Shows = cinema.Schedule(), Cinema.Fee });
    }

    [HttpGet]
    public IActionResult Availability(string id) =>
        cinema.Schedule().Any(s => s.Id == id) ? Json(cinema.Taken(id)) : NotFound();

    [HttpGet]
    public IActionResult Tickets() => Json(cinema.Mine(Owner()));

    [HttpPost, ValidateAntiForgeryToken]
    public IActionResult Book([FromBody] Order order)
    {
        if (!ModelState.IsValid) return BadRequest();
        var ticket = cinema.Book(Owner(), order);
        return ticket == null ? Conflict() : Json(ticket);
    }
}
