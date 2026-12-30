using System;
using System.Collections.Generic;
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
    [Route("api/messages")]
    [Authorize]
    public class MessagesController : ControllerBase
    {
        private readonly string _connectionString;

        public MessagesController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection")!;
        }

        /// <summary>
        /// Get the conversation between the current user and another user (oldest first)
        /// </summary>
        [HttpGet("{otherUserId:int}")]
        public async Task<IActionResult> GetConversation(int otherUserId)
        {
            int userId = GetUserId();
            if (userId == 0)
                return Unauthorized(new ApiResponse<string> { Success = false, Message = "Unauthorized" });

            var messages = new List<MessageDto>();

            try
            {
                using var conn = new SqlConnection(_connectionString);
                await conn.OpenAsync();

                using var cmd = new SqlCommand(
                    "SELECT MessageId, SenderId, ReceiverId, ProjectId, BidId, MessageContent, " +
                    "MessageType, AttachmentUrl, IsRead, CreatedDate " +
                    "FROM Messages " +
                    "WHERE (SenderId = @UserId AND ReceiverId = @OtherUserId) " +
                    "   OR (SenderId = @OtherUserId AND ReceiverId = @UserId) " +
                    "ORDER BY CreatedDate ASC",
                    conn);

                cmd.Parameters.AddWithValue("@UserId", userId);
                cmd.Parameters.AddWithValue("@OtherUserId", otherUserId);

                using var reader = await cmd.ExecuteReaderAsync();
                while (await reader.ReadAsync())
                {
                    messages.Add(MapMessage(reader));
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new ApiResponse<string> { Success = false, Message = ex.Message });
            }

            return Ok(new ApiResponse<List<MessageDto>>
            {
                Success = true,
                Message = "Messages loaded",
                Data = messages
            });
        }

        /// <summary>
        /// Send a new message
        /// </summary>
        [HttpPost("send")]
        public async Task<IActionResult> SendMessage([FromBody] SendMessageRequest request)
        {
            int userId = GetUserId();
            if (userId == 0)
                return Unauthorized(new ApiResponse<string> { Success = false, Message = "Unauthorized" });

            MessageDto? sent = null;

            try
            {
                using var conn = new SqlConnection(_connectionString);
                await conn.OpenAsync();

                using var cmd = new SqlCommand(
                    "INSERT INTO Messages (SenderId, ReceiverId, ProjectId, BidId, MessageContent, " +
                    "MessageType, AttachmentUrl, IsRead, CreatedDate) " +
                    "OUTPUT INSERTED.MessageId, INSERTED.SenderId, INSERTED.ReceiverId, " +
                    "INSERTED.ProjectId, INSERTED.BidId, INSERTED.MessageContent, " +
                    "INSERTED.MessageType, INSERTED.AttachmentUrl, INSERTED.IsRead, INSERTED.CreatedDate " +
                    "VALUES (@SenderId, @ReceiverId, @ProjectId, @BidId, @MessageContent, " +
                    "@MessageType, @AttachmentUrl, 0, GETDATE())",
                    conn);

                cmd.Parameters.AddWithValue("@SenderId", userId);
                cmd.Parameters.AddWithValue("@ReceiverId", request.ReceiverId);
                cmd.Parameters.AddWithValue("@ProjectId", (object?)request.ProjectId ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@BidId", (object?)request.BidId ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@MessageContent", (object?)request.MessageContent ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@MessageType", (object?)request.MessageType ?? (object)"Text");
                cmd.Parameters.AddWithValue("@AttachmentUrl", (object?)request.AttachmentUrl ?? DBNull.Value);

                using var reader = await cmd.ExecuteReaderAsync();
                if (await reader.ReadAsync())
                {
                    sent = MapMessage(reader);
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new ApiResponse<string> { Success = false, Message = ex.Message });
            }

            if (sent == null)
                return BadRequest(new ApiResponse<string> { Success = false, Message = "Failed to send message" });

            return Ok(new ApiResponse<MessageDto>
            {
                Success = true,
                Message = "Message sent",
                Data = sent
            });
        }

        /// <summary>
        /// Mark all messages from otherUserId to the current user as read
        /// </summary>
        [HttpPut("{otherUserId:int}/read")]
        public async Task<IActionResult> MarkConversationAsRead(int otherUserId)
        {
            int userId = GetUserId();
            if (userId == 0)
                return Unauthorized(new ApiResponse<string> { Success = false, Message = "Unauthorized" });

            try
            {
                using var conn = new SqlConnection(_connectionString);
                await conn.OpenAsync();

                using var cmd = new SqlCommand(
                    "UPDATE Messages SET IsRead = 1 " +
                    "WHERE SenderId = @OtherUserId AND ReceiverId = @UserId AND IsRead = 0",
                    conn);

                cmd.Parameters.AddWithValue("@OtherUserId", otherUserId);
                cmd.Parameters.AddWithValue("@UserId", userId);

                await cmd.ExecuteNonQueryAsync();
            }
            catch (Exception ex)
            {
                return StatusCode(500, new ApiResponse<string> { Success = false, Message = ex.Message });
            }

            return Ok(new ApiResponse<string> { Success = true, Message = "Messages marked as read" });
        }

        private static MessageDto MapMessage(SqlDataReader reader)
        {
            return new MessageDto
            {
                MessageId = reader["MessageId"] != DBNull.Value ? Convert.ToInt32(reader["MessageId"]) : 0,
                SenderId = reader["SenderId"] != DBNull.Value ? Convert.ToInt32(reader["SenderId"]) : 0,
                ReceiverId = reader["ReceiverId"] != DBNull.Value ? Convert.ToInt32(reader["ReceiverId"]) : 0,
                ProjectId = reader["ProjectId"] != DBNull.Value ? Convert.ToInt32(reader["ProjectId"]) : null,
                BidId = reader["BidId"] != DBNull.Value ? Convert.ToInt32(reader["BidId"]) : null,
                MessageContent = reader["MessageContent"]?.ToString(),
                MessageType = reader["MessageType"]?.ToString() ?? "Text",
                AttachmentUrl = reader["AttachmentUrl"]?.ToString(),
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
