using System;
using System.Collections.Generic;
using System.Data;
using System.Security.Claims;
using System.Threading.Tasks;
using BuniyaadSetu.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;

namespace BuniyaadSetu.Controllers
{
    [ApiController]
    [Route("api/notifications")]
    [Authorize]
    public class NotificationsController : ControllerBase
    {
        private readonly string _connectionString;

        public NotificationsController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection")!;
        }

        /// <summary>
        /// Get the logged-in user's notifications (top 50, newest first)
        /// </summary>
        [HttpGet]
        public async Task<IActionResult> GetNotifications()
        {
            int userId = GetUserId();
            if (userId == 0)
                return Unauthorized(new ApiResponse<string> { Success = false, Message = "Unauthorized" });

            var notifications = new List<NotificationDto>();

            try
            {
                using var conn = new SqlConnection(_connectionString);
                await conn.OpenAsync();

                using var cmd = new SqlCommand(
                    "SELECT TOP 50 NotificationId, UserId, NotificationType, NotificationTitle, " +
                    "NotificationMessage, RelatedProjectId, RelatedBidId, IsRead, CreatedDate " +
                    "FROM Notifications " +
                    "WHERE UserId = @UserId " +
                    "ORDER BY CreatedDate DESC",
                    conn);

                cmd.Parameters.AddWithValue("@UserId", userId);

                using var reader = await cmd.ExecuteReaderAsync();
                while (await reader.ReadAsync())
                {
                    notifications.Add(MapNotification(reader));
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new ApiResponse<string> { Success = false, Message = ex.Message });
            }

            return Ok(new ApiResponse<List<NotificationDto>>
            {
                Success = true,
                Message = "Notifications loaded",
                Data = notifications
            });
        }

        /// <summary>
        /// Mark a single notification as read
        /// </summary>
        [HttpPut("{id:int}/read")]
        public async Task<IActionResult> MarkAsRead(int id)
        {
            int userId = GetUserId();
            if (userId == 0)
                return Unauthorized(new ApiResponse<string> { Success = false, Message = "Unauthorized" });

            try
            {
                using var conn = new SqlConnection(_connectionString);
                await conn.OpenAsync();

                // Only update if the notification belongs to the current user
                using var cmd = new SqlCommand(
                    "UPDATE Notifications SET IsRead = 1 " +
                    "WHERE NotificationId = @NotificationId AND UserId = @UserId",
                    conn);

                cmd.Parameters.AddWithValue("@NotificationId", id);
                cmd.Parameters.AddWithValue("@UserId", userId);

                int rows = await cmd.ExecuteNonQueryAsync();
                if (rows == 0)
                    return NotFound(new ApiResponse<string> { Success = false, Message = "Notification not found" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new ApiResponse<string> { Success = false, Message = ex.Message });
            }

            return Ok(new ApiResponse<string> { Success = true, Message = "Notification marked as read" });
        }

        /// <summary>
        /// Mark all notifications as read for the current user
        /// </summary>
        [HttpPut("read-all")]
        public async Task<IActionResult> MarkAllAsRead()
        {
            int userId = GetUserId();
            if (userId == 0)
                return Unauthorized(new ApiResponse<string> { Success = false, Message = "Unauthorized" });

            try
            {
                using var conn = new SqlConnection(_connectionString);
                await conn.OpenAsync();

                using var cmd = new SqlCommand(
                    "UPDATE Notifications SET IsRead = 1 WHERE UserId = @UserId AND IsRead = 0",
                    conn);

                cmd.Parameters.AddWithValue("@UserId", userId);
                await cmd.ExecuteNonQueryAsync();
            }
            catch (Exception ex)
            {
                return StatusCode(500, new ApiResponse<string> { Success = false, Message = ex.Message });
            }

            return Ok(new ApiResponse<string> { Success = true, Message = "All notifications marked as read" });
        }

        private static NotificationDto MapNotification(SqlDataReader reader)
        {
            return new NotificationDto
            {
                NotificationId = reader["NotificationId"] != DBNull.Value ? Convert.ToInt32(reader["NotificationId"]) : 0,
                UserId = reader["UserId"] != DBNull.Value ? Convert.ToInt32(reader["UserId"]) : 0,
                NotificationType = reader["NotificationType"]?.ToString(),
                NotificationTitle = reader["NotificationTitle"]?.ToString(),
                NotificationMessage = reader["NotificationMessage"]?.ToString(),
                RelatedProjectId = reader["RelatedProjectId"] != DBNull.Value ? Convert.ToInt32(reader["RelatedProjectId"]) : null,
                RelatedBidId = reader["RelatedBidId"] != DBNull.Value ? Convert.ToInt32(reader["RelatedBidId"]) : null,
                IsRead = reader["IsRead"] != DBNull.Value && Convert.ToBoolean(reader["IsRead"]),
                CreatedDate = reader["CreatedDate"] != DBNull.Value ? Convert.ToDateTime(reader["CreatedDate"]) : DateTime.UtcNow
            };
        }

        private int GetUserId()
        {
            var claim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (claim == null) return 0;
            return int.TryParse(claim.Value, out int id) ? id : 0;
        }
    }
}
