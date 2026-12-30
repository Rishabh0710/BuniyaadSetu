using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using BuniyaadSetu.Models;
using System;
using System.IO;
using System.Threading.Tasks;

namespace BuniyaadSetu.Controllers
{
    /// <summary>
    /// Handles file uploads (project photos etc.)
    /// </summary>
    [ApiController]
    [Route("api/upload")]
    public class UploadsController : ControllerBase
    {
        private static readonly string[] AllowedExtensions = { ".jpg", ".jpeg", ".png", ".webp", ".heic" };
        private const long MaxFileSizeBytes = 8 * 1024 * 1024; // 8 MB

        /// <summary>
        /// Upload a photo — returns the absolute URL to the stored file
        /// </summary>
        [HttpPost("photo")]
        [Authorize]
        public async Task<IActionResult> UploadPhoto(IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest(new ApiResponse<string> { Success = false, Message = "No file provided" });

            if (file.Length > MaxFileSizeBytes)
                return BadRequest(new ApiResponse<string> { Success = false, Message = "File too large (max 8 MB)" });

            var ext = Path.GetExtension(file.FileName)?.ToLowerInvariant() ?? "";
            if (Array.IndexOf(AllowedExtensions, ext) < 0)
                return BadRequest(new ApiResponse<string> { Success = false, Message = "Only JPG/PNG/WEBP images allowed" });

            var uploadsDir = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
            Directory.CreateDirectory(uploadsDir);

            var fileName = $"{Guid.NewGuid():N}{ext}";
            var filePath = Path.Combine(uploadsDir, fileName);

            await using (var stream = System.IO.File.Create(filePath))
            {
                await file.CopyToAsync(stream);
            }

            var baseUrl = $"{Request.Scheme}://{Request.Host}";
            var url = $"{baseUrl}/uploads/{fileName}";

            return Ok(new ApiResponse<string>
            {
                Success = true,
                Message = "Uploaded",
                Data = url
            });
        }
    }
}
