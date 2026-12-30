using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.StaticFiles;
using Lumiere.Models;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
// Keep antiforgery keys outside the public wwwroot folder.
// Avoid DPAPI on shared IIS hosting (Production) where the app pool user profile may be unloaded.
var keys = Directory.CreateDirectory(Path.Combine(builder.Environment.ContentRootPath, "App_Data", "keys"));
var protection = builder.Services.AddDataProtection().PersistKeysToFileSystem(keys);
if (OperatingSystem.IsWindows() && builder.Environment.IsDevelopment())
    protection.ProtectKeysWithDpapi();
builder.Services.AddSingleton<Cinema>();
builder.Services.AddAntiforgery(o => o.HeaderName = "X-CSRF");
builder.Services.Configure<ForwardedHeadersOptions>(o =>
{
    o.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
});

var app = builder.Build();
app.UseForwardedHeaders();

var contentTypes = new FileExtensionContentTypeProvider();
contentTypes.Mappings[".webm"] = "video/webm";
contentTypes.Mappings[".mp4"] = "video/mp4";
contentTypes.Mappings[".glb"] = "model/gltf-binary";
app.UseStaticFiles(new StaticFileOptions { ContentTypeProvider = contentTypes });

app.MapControllerRoute("default", "{controller=Cinema}/{action=Index}");
app.Run();
