using System.ComponentModel.DataAnnotations;
using System.Text.Json;

namespace Lumiere.Models;

public record Movie(int Id, string Title, string Genre, int Minutes, string Rating, string Tagline);
public record Show(string Id, int Movie, string Day, string Time, string Hall);
public record Seat(string Id, int Row, int Col, string Category, int Price);
public record Ticket(string Code, string Title, Show Show, string[] Seats, int Subtotal, int Fee, int Total);
public record Booking(string Owner, Ticket Ticket);
public record Order(
    [Required] string ShowId,
    [Required, MinLength(1), MaxLength(6)] string[] Seats,
    [Required, StringLength(80, MinimumLength = 3), RegularExpression(@"[\p{L}][\p{L} .’'\-]+ [\p{L}][\p{L} .’'\-]*")] string Name,
    [Required, EmailAddress, MaxLength(150)] string Email,
    [Required, RegularExpression(@"5[0-9]{9}")] string Phone);

public class Cinema
{
    public readonly Movie[] Movies = [
        new(0, "Avengers: Doomsday", "Aksiyon · Bilim Kurgu", 162, "13+", "Çoklu evrenin kaderi tek bir hesaplaşmaya bağlı."),
        new(1, "Örümcek-Adam: Yepyeni Bir Gün", "Aksiyon · Macera", 144, "13+", "Maskenin ardında sıfırdan başlayan yeni bir hayat."),
        new(2, "Yıldızlararası", "Bilim Kurgu · Dram", 169, "10+", "İnsanlık Dünya’da doğdu, burada ölmek zorunda değil."),
        new(3, "Moana 2", "Animasyon · Macera", 100, "Genel", "Okyanusun ötesinden gelen kadim çağrıya yeni bir yolculuk."),
        new(4, "Dune: Çöl Gezegeni Bölüm İki", "Bilim Kurgu · Epik", 166, "13+", "Arrakis’in kumlarında kehanet gerçeğe dönüşüyor.")
    ];
    public const int Fee = 12;
    public readonly Seat[] Seats = (from i in Enumerable.Range(0, 9)
                                    from j in Enumerable.Range(0, 12)
                                    select new Seat($"{(char)('A' + i)}{j + 1}", i, j,
                                        i == 8 ? "VIP" : i >= 3 ? "Premium" : "Standart",
                                        i == 8 ? 320 : i >= 3 ? 240 : 180)).ToArray();

    // Her film için ayrı salon. Saatleri İstanbul yerel saatine göre sun.
    public Show[] Schedule()
    {
        var now = DateTimeOffset.UtcNow.ToOffset(TimeSpan.FromHours(3)).DateTime;
        var hours = new[] { "12:00", "15:15", "18:30", "21:45" };
        return (from day in Enumerable.Range(0, 7)
                from movie in Movies
                from time in hours
                let date = now.Date.AddDays(day)
                where date.Add(TimeSpan.Parse(time)) > now
                let stamp = date.ToString("yyyy-MM-dd")
                select new Show($"{movie.Id}-{stamp}-{time}", movie.Id, stamp, time, $"Salon {movie.Id + 1:00}")).ToArray();
    }

    readonly object gate = new();
    readonly string file;
    readonly List<Booking> bookings;
    public Cinema(IWebHostEnvironment env)
    {
        file = Path.Combine(env.ContentRootPath, "App_Data", "bookings.json");
        Directory.CreateDirectory(Path.GetDirectoryName(file)!);
        bookings = File.Exists(file) ? JsonSerializer.Deserialize<List<Booking>>(File.ReadAllText(file))! : [];
    }

    public Ticket[] Mine(string owner)
    {
        lock (gate) return bookings.Where(x => x.Owner == owner).Select(x => x.Ticket).Reverse().ToArray();
    }

    public string[] Taken(string id)
    {
        // Kararlı tohum, aynı seansta sayfa yenilendiğinde doluluk değişmez.
        var seed = id.Aggregate(17, (h, c) => unchecked(h * 31 + c));
        var random = new Random(seed);
        var demo = Seats.Where(s => random.NextDouble() < 0.19 && s.Id != "F6").Select(s => s.Id);
        lock (gate) return demo.Concat(bookings.Where(b => b.Ticket.Show.Id == id)
                                    .SelectMany(b => b.Ticket.Seats)).ToArray();
    }

    // Tek uygulama sürecinde doluluk denetimi ve kayıt aynı kilit altında.
    public Ticket? Book(string owner, Order order)
    {
        lock (gate)
        {
            var show = Schedule().FirstOrDefault(s => s.Id == order.ShowId);
            var seats = Seats.Where(s => order.Seats.Contains(s.Id)).ToArray();
            if (show == null || seats.Length != order.Seats.Length || Taken(show.Id).Intersect(order.Seats).Any()) return null;
            var sum = seats.Sum(s => s.Price);
            int fee = Fee * seats.Length;
            var code = "LM-" + Guid.NewGuid().ToString("N")[..12].ToUpperInvariant();
            var ticket = new Ticket(code, Movies[show.Movie].Title, show, seats.Select(s => s.Id).ToArray(), sum, fee, sum + fee);
            var booking = new Booking(owner, ticket);
            File.WriteAllText(file + ".tmp", JsonSerializer.Serialize(bookings.Append(booking)));
            File.Move(file + ".tmp", file, true);
            bookings.Add(booking);
            return ticket;
        }
    }
}
